import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import './Campus3D.css';

type Person = { id: string; name: string; color: string; location: string; activity: string };
type Props = { people: Person[]; selected: string | null; onSelect: (id: string) => void };

const LOBBY_MODEL = 'https://cdn.3dassets.dev/assets/26326/v1/model.glb';
const WALKER_MODEL = 'https://tevy.dev/models/casual-walker/v1/lod0.glb';
const clamp = THREE.MathUtils.clamp;

function makeAvatar(color: string, isPlayer = false) {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: '#d9a985', roughness: .82 });
  const shirt = new THREE.MeshStandardMaterial({ color, roughness: .78 });
  const trousers = new THREE.MeshStandardMaterial({ color: isPlayer ? '#182d3a' : '#34434b', roughness: .9 });
  const dark = new THREE.MeshStandardMaterial({ color: '#292b2c', roughness: .75 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.27, .55, 5, 10), shirt);
  body.position.y = 1.02; body.castShadow = true; group.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .16, 10), skin);
  neck.position.y = 1.43; group.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.19, 18, 14), skin);
  head.position.y = 1.64; head.castShadow = true; group.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.195, 16, 10, 0, Math.PI * 2, 0, Math.PI * .48), dark);
  hair.position.y = 1.72; group.add(hair);
  const leftArm = new THREE.Group(); leftArm.position.set(-.32, 1.25, 0);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .38, 4, 8), shirt); armL.position.y = -.23; armL.castShadow = true; leftArm.add(armL); group.add(leftArm);
  const rightArm = new THREE.Group(); rightArm.position.set(.32, 1.25, 0);
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .38, 4, 8), shirt); armR.position.y = -.23; armR.castShadow = true; rightArm.add(armR); group.add(rightArm);
  const leftLeg = new THREE.Group(); leftLeg.position.set(-.13, .68, 0);
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .39, 4, 8), trousers); legL.position.y = -.24; legL.castShadow = true; leftLeg.add(legL);
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(.16, .09, .28), dark); shoeL.position.set(0, -.49, -.045); leftLeg.add(shoeL); group.add(leftLeg);
  const rightLeg = new THREE.Group(); rightLeg.position.set(.13, .68, 0);
  const legR = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .39, 4, 8), trousers); legR.position.y = -.24; legR.castShadow = true; rightLeg.add(legR);
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(.16, .09, .28), dark); shoeR.position.set(0, -.49, -.045); rightLeg.add(shoeR); group.add(rightLeg);
  const selectionRing = new THREE.Mesh(new THREE.TorusGeometry(.48, .045, 8, 32), new THREE.MeshBasicMaterial({ color: '#f0c45a' }));
  selectionRing.name = 'selection-ring'; selectionRing.rotation.x = Math.PI / 2; selectionRing.position.y = .08; selectionRing.visible = false; group.add(selectionRing);
  group.userData.rig = { body, leftArm, rightArm, leftLeg, rightLeg };
  return group;
}

function makeTag(text: string) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(15,29,35,.82)'; ctx.beginPath(); ctx.roundRect(8, 8, 496, 112, 24); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px system-ui'; ctx.textAlign = 'center'; ctx.fillText(text, 256, 78);
  }
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(1.9, .48, 1); sprite.position.y = 2.15; return sprite;
}

export default function Campus3D({ people, selected, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [move, setMove] = useState({ x: 0, y: 0 });
  const moveRef = useRef(move); moveRef.current = move;
  const selectedRef = useRef(selected); selectedRef.current = selected;
  const onSelectRef = useRef(onSelect); onSelectRef.current = onSelect;
  const peopleRef = useRef(people); peopleRef.current = people;
  const [joystick, setJoystick] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const root = host.current; if (!root) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#b9cbd0');
    scene.fog = new THREE.Fog('#b9cbd0', 42, 105);
    const camera = new THREE.PerspectiveCamera(62, root.clientWidth / root.clientHeight, .1, 180);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.physicallyCorrectLights = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight('#e9f3ff', '#66705d', 1.35));
    scene.add(new THREE.AmbientLight('#d9e5e8', 0.28));
    const sun = new THREE.DirectionalLight('#fff0d7', 2.5);
    sun.position.set(-22, 36, 18); sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.bias = -0.00018;
    sun.shadow.normalBias = 0.025;
    sun.shadow.camera.left = -28; sun.shadow.camera.right = 28; sun.shadow.camera.top = 28; sun.shadow.camera.bottom = -28;
    scene.add(sun);

    const mat = (c: string, rough = .88) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(110, 120), mat('#647b58'));
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -.08, 19); grass.receiveShadow = true; scene.add(grass);
    const drive = new THREE.Mesh(new THREE.PlaneGeometry(13, 38), mat('#737a78'));
    drive.rotation.x = -Math.PI / 2; drive.position.set(0, -.035, 18); scene.add(drive);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 25), mat('#c7c4b9'));
    path.rotation.x = -Math.PI / 2; path.position.set(0, -.012, 15); scene.add(path);
    const curbMat = mat('#d4d0c5');
    [-3.2, 3.2].forEach(x => { const curb = new THREE.Mesh(new THREE.BoxGeometry(.16, .16, 24), curbMat); curb.position.set(x, .02, 16); scene.add(curb); });
    const facadeMat = new THREE.MeshStandardMaterial({ color: '#d9dedc', roughness: .48, metalness: .12 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#47727d', roughness: .22, metalness: .38 });
    const facade = new THREE.Mesh(new THREE.BoxGeometry(17, 5.4, .45), facadeMat);
    facade.position.set(0, 2.7, -4.85); facade.castShadow = true; scene.add(facade);
    for (let i = 0; i < 7; i++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.65, .08), glassMat);
      win.position.set(-6 + i * 2, 3.25, -4.58); scene.add(win);
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(7, .18, 2.4), mat('#283f45', .45));
    canopy.position.set(0, 3.35, 1.8); canopy.castShadow = true; scene.add(canopy);
    for (const x of [-3.2, 3.2]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(.18, 3.25, .18), mat('#c7d0cb'));
      pillar.position.set(x, 1.62, 2.65); scene.add(pillar);
    }
    const planterMat = mat('#303f35');
    for (const x of [-5.1, 5.1]) {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.6, .55, 2.1), planterMat);
      planter.position.set(x, .25, 8); planter.castShadow = true; scene.add(planter);
      for (let j = 0; j < 5; j++) {
        const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 1), mat(j % 2 ? '#476c4d' : '#6d8b59'));
        bush.position.set(x - .55 + j * .27, .75 + (j % 2) * .12, 8 + (j % 2) * .2); bush.castShadow = true; scene.add(bush);
      }
    }
    for (let i = 0; i < 28; i++) {
      const x = -24 + (i * 17 % 48); const z = 7 + (i * 23 % 48);
      if (Math.abs(x) < 7 && z < 24) continue;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.12, .19, 1.7, 8), mat('#6c5139'));
      trunk.position.set(x, .85, z); trunk.castShadow = true; scene.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.25, 12, 10), mat(i % 2 ? '#55764c' : '#6d8b58'));
      crown.scale.set(1, 1.15, 1); crown.position.set(x, 2.35, z); crown.castShadow = true; scene.add(crown);
    }
    const lampMat = new THREE.MeshStandardMaterial({ color: '#303a3c', metalness: .65, roughness: .35 });
    for (const x of [-4.6, 4.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .07, 3.5, 8), lampMat); pole.position.set(x, 1.75, 17); scene.add(pole);
      const head = new THREE.Mesh(new THREE.BoxGeometry(.42, .12, .22), mat('#f8e7b7', .25)); head.position.set(x, 3.48, 17); scene.add(head);
      const glow = new THREE.PointLight('#ffe4b0', 1.2, 9); glow.position.set(x, 3.2, 17); scene.add(glow);
    }

    const collisionBoxes: THREE.Box3[] = [];
    const employees = new Map<string, THREE.Group>();
    const loader = new GLTFLoader();
    loader.load(LOBBY_MODEL, gltf => {
      const lobby = gltf.scene;
      lobby.position.set(0, 0, 0);
      lobby.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = true; obj.receiveShadow = true;
          obj.geometry.computeBoundingBox();
          const box = new THREE.Box3().setFromObject(obj);
          const size = box.getSize(new THREE.Vector3());
          if (size.x > .28 && size.z > .28 && size.x < 7 && size.z < 7 && box.max.y > .35 && box.min.y < 2.1) collisionBoxes.push(box);
        }
      });
      scene.add(lobby);
      const latestPeople = peopleRef.current;
      latestPeople.slice(0, 5).forEach((person, i) => {
        const npc = makeAvatar(person.color || '#315d69');
        const spots = [[-3.8, 0, -1.7], [3.7, 0, -1.4], [1.8, 0, 2.2], [-1.7, 0, -3.1], [4.3, 0, 2.8]];
        npc.position.set(spots[i][0], 0, spots[i][2]);
        npc.add(makeTag(person.name));
        npc.userData.personId = person.id;
        scene.add(npc); employees.set(person.id, npc);
      });
      setLoading(false);
    }, undefined, () => { setLoading(false); setLoadError('Gerçekçi ofis modeli yüklenemedi. İnternet bağlantısını kontrol edip sayfayı yenile.'); });

    const player = makeAvatar('#1d6570', true);
    player.position.set(0, 0, 9.4); scene.add(player);
    const characterMixers: THREE.AnimationMixer[] = [];
    const walkerLoader = new GLTFLoader();
    walkerLoader.load(WALKER_MODEL, gltf => {
      const installCharacter = (fallback: THREE.Group, isPlayer: boolean) => {
        const model = cloneSkeleton(gltf.scene);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const scale = 1.72 / Math.max(size.y, 0.01);
        model.scale.setScalar(scale);
        const scaledBounds = new THREE.Box3().setFromObject(model);
        model.position.y -= scaledBounds.min.y;
        model.traverse(obj => {
          if (obj instanceof THREE.Mesh) { obj.castShadow = true; obj.receiveShadow = true; }
        });
        fallback.visible = false;
        fallback.add(model);
        const mixer = new THREE.AnimationMixer(model);
        characterMixers.push(mixer);
        const idleClip = gltf.animations.find(a => /idle|stand/i.test(a.name)) || gltf.animations[0];
        const walkClip = gltf.animations.find(a => /walk|run/i.test(a.name)) || idleClip;
        const idleAction = idleClip ? mixer.clipAction(idleClip) : null;
        const walkAction = walkClip ? mixer.clipAction(walkClip) : null;
        idleAction?.play();
        fallback.userData.characterActions = { idleAction, walkAction, active: 'idle' };
        fallback.userData.isAnimatedCharacter = true;
        if (!isPlayer) {
          const tag = fallback.children.find(child => child instanceof THREE.Sprite);
          if (tag) tag.position.y = 2.05;
        }
      };
      installCharacter(player, true);
      employees.forEach(npc => installCharacter(npc, false));
    }, undefined, () => {
      // The detailed procedural character remains as a reliable offline fallback.
    });
    let yaw = 0; let pitch = .22; let cameraDistance = 5.8;
    const keys = new Set<string>();
    const keyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { keys.add(k); e.preventDefault(); }
    };
    const keyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    let dragging = false; let lastX = 0; let lastY = 0;
    const pointerDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; };
    const pointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      yaw -= (e.clientX - lastX) * .006;
      pitch = clamp(pitch + (e.clientY - lastY) * .004, -.05, .72);
      lastX = e.clientX; lastY = e.clientY;
    };
    const pointerUp = () => { dragging = false; };
    const wheel = (e: WheelEvent) => { cameraDistance = clamp(cameraDistance + e.deltaY * .004, 3.4, 9); };
    renderer.domElement.addEventListener('pointerdown', pointerDown);
    window.addEventListener('pointermove', pointerMove); window.addEventListener('pointerup', pointerUp);
    renderer.domElement.addEventListener('wheel', wheel, { passive: true });
    const raycaster = new THREE.Raycaster(); const pointer = new THREE.Vector2();
    const click = (e: PointerEvent) => {
      if (dragging) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([...employees.values()], true);
      if (hits.length) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.personId) obj = obj.parent;
        if (obj?.userData.personId) onSelectRef.current(obj.userData.personId);
      }
    };
    renderer.domElement.addEventListener('click', click);

    const clock = new THREE.Clock();
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), .04);
      const forwardInput = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - moveRef.current.y;
      const sideInput = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0) + moveRef.current.x;
      const inputLength = Math.hypot(forwardInput, sideInput);
      let walking = false;
      if (inputLength > .08) {
        const f = forwardInput / Math.max(1, inputLength); const s = sideInput / Math.max(1, inputLength);
        const dx = -Math.sin(yaw) * f + Math.cos(yaw) * s;
        const dz = -Math.cos(yaw) * f - Math.sin(yaw) * s;
        const speed = keys.has('shift') ? 6.1 : 3.7;
        const nx = clamp(player.position.x + dx * speed * dt, -30, 30);
        const nz = clamp(player.position.z + dz * speed * dt, -10, 58);
        const blocked = collisionBoxes.some(box => {
          const px = clamp(nx, box.min.x, box.max.x); const pz = clamp(nz, box.min.z, box.max.z);
          return (nx - px) ** 2 + (nz - pz) ** 2 < .42 ** 2 && box.max.y > .45;
        });
        if (!blocked) { player.position.x = nx; player.position.z = nz; }
        yaw = Math.atan2(-dx, -dz);
        walking = true;
      }
      const playerActions = player.userData.characterActions;
      if (playerActions) {
        const next = walking ? 'walk' : 'idle';
        if (playerActions.active !== next) {
          const from = playerActions.active === 'walk' ? playerActions.walkAction : playerActions.idleAction;
          const to = next === 'walk' ? playerActions.walkAction : playerActions.idleAction;
          if (to) { to.reset().fadeIn(.18).play(); from?.fadeOut(.18); }
          playerActions.active = next;
        }
      }
      const rig = player.userData.rig;
      if (rig) {
        const swing = walking ? Math.sin(performance.now() * .012) * .55 : 0;
        rig.leftArm.rotation.x = swing; rig.rightArm.rotation.x = -swing;
        rig.leftLeg.rotation.x = -swing; rig.rightLeg.rotation.x = swing;
        rig.body.position.y = 1.02 + (walking ? Math.abs(Math.sin(performance.now() * .024)) * .045 : 0);
      }
      player.rotation.y = yaw;
      characterMixers.forEach(mixer => mixer.update(dt));
      employees.forEach((npc, id) => {
        const rigNpc = npc.userData.rig;
        if (rigNpc) {
          const phase = performance.now() * .0015 + id.length;
          rigNpc.leftArm.rotation.x = Math.sin(phase) * .04;
          rigNpc.rightArm.rotation.x = -Math.sin(phase) * .04;
        }
        const ring = npc.getObjectByName('selection-ring');
        if (ring) ring.visible = id === selectedRef.current;
      });
      const target = new THREE.Vector3(player.position.x + Math.sin(yaw) * cameraDistance, 2.7 + pitch * 3, player.position.z + Math.cos(yaw) * cameraDistance);
      camera.position.lerp(target, 1 - Math.pow(.001, dt));
      camera.lookAt(player.position.x, 1.15, player.position.z);
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      camera.aspect = root.clientWidth / root.clientHeight; camera.updateProjectionMatrix();
      renderer.setSize(root.clientWidth, root.clientHeight);
    };
    const observer = new ResizeObserver(resize); observer.observe(root);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp);
      window.removeEventListener('pointermove', pointerMove); window.removeEventListener('pointerup', pointerUp);
      renderer.domElement.removeEventListener('pointerdown', pointerDown);
      renderer.domElement.removeEventListener('wheel', wheel); renderer.domElement.removeEventListener('click', click);
      renderer.dispose();
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const material = obj.material;
          if (Array.isArray(material)) material.forEach(m => m.dispose()); else material.dispose();
        }
      });
      if (root.contains(renderer.domElement)) root.removeChild(renderer.domElement);
    };
  }, []);

  const updateStick = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMove({ x: clamp((e.clientX - (r.left + r.width / 2)) / (r.width * .42), -1, 1), y: clamp((e.clientY - (r.top + r.height / 2)) / (r.height * .42), -1, 1) });
  };
  const startStick = (e: ReactPointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); setJoystick(true); updateStick(e); };
  const stopStick = () => { setJoystick(false); setMove({ x: 0, y: 0 }); };

  return <div className="campus3d-wrap realistic-campus">
    <div className="campus3d-canvas" ref={host} />
    {loading && <div className="campus-loading"><span className="loading-orbit" />Gerçekçi ofis sahnesi yükleniyor…</div>}
    {loadError && <div className="campus-load-error">{loadError}</div>}
    <div className="campus3d-hud"><b>ŞENGÜL BİLİŞİM · GENEL MERKEZ</b><span>Sürükle: kamera · Joystick: yürü · Shift: koş</span></div>
    <div className="joystick realistic-joystick" onPointerDown={startStick} onPointerMove={e => { if (joystick) updateStick(e); }} onPointerUp={stopStick} onPointerCancel={stopStick}>
      <div className="joystick-knob" style={{ transform: 'translate(' + move.x * 23 + 'px,' + move.y * 23 + 'px)' }} />
    </div>
    <div className="camera-hint">Ekranın boş alanını sürükleyerek kamerayı çevir</div>
  </div>;
}
