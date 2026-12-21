import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import './Campus3D.css';

type Person={id:string;name:string;color:string;location:string;activity:string};
type Props={people:Person[];selected:string|null;onSelect:(id:string)=>void};
const zones:[string,number,number,string][]=[
 ['GENEL MERKEZ',-15,-8,'#e9eee8'],['KAFE',-2,-8,'#f3dfbd'],['E-SPORTS',9,-8,'#dcd2ef'],
 ['DİNLENME',19,-8,'#eee3cf'],['FUTBOL',-14,10,'#438e59'],['BASKETBOL',0,11,'#4c9bc8'],
 ['TENİS',12,11,'#4f9d82'],['HAVUZ',22,2,'#5dbbd0'],['ZEN BAHÇESİ',4,2,'#b7d6a6']
];
const color=(value:string)=>new THREE.Color(value);
export default function Campus3D({people,selected,onSelect}:Props){
 const host=useRef<HTMLDivElement>(null);const [move,setMove]=useState({x:0,y:0});const moveRef=useRef(move);moveRef.current=move;const selectedRef=useRef(selected);selectedRef.current=selected;const [joystick,setJoystick]=useState(false);
 useEffect(()=>{
  const root=host.current;if(!root)return;
  const scene=new THREE.Scene();scene.background=color('#dcebdc');scene.fog=new THREE.Fog('#dcebdc',38,78);
  const camera=new THREE.PerspectiveCamera(48,root.clientWidth/root.clientHeight,.1,150);camera.position.set(30,34,42);camera.lookAt(0,0,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;root.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#ffffff','#769879',2));const sun=new THREE.DirectionalLight('#fff4db',2.4);sun.position.set(-18,35,20);sun.castShadow=true;scene.add(sun);
  const mat=(c:string,rough=0.9)=>new THREE.MeshStandardMaterial({color:c,roughness:rough});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(66,48),mat('#a9cda7'));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(66,3.2),mat('#f3e8ca'));path.rotation.x=-Math.PI/2;path.position.set(0,.025,0);scene.add(path);
  const addBox=(x:number,z:number,w:number,d:number,h:number,c:string)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,h/2,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m};
  const addZone=(name:string,x:number,z:number,c:string)=>{const pad=new THREE.Mesh(new THREE.BoxGeometry(name==='GENEL MERKEZ'?15:8,0.3,name==='GENEL MERKEZ'?9:7),mat(c));pad.position.set(x,.16,z);pad.receiveShadow=true;scene.add(pad);};
  zones.forEach(([name,x,z,c])=>{addZone(name,x,z,c);});
  // Headquarters and activity buildings
  addBox(-15,-8,14,8,3.3,'#f6f5eb');addBox(-15,-12,14,.35,1.2,'#8bbeb4');addBox(-2,-8,7,6,2.8,'#fff0d9');addBox(9,-8,7,6,2.8,'#eee6fb');addBox(19,-8,7,6,2.8,'#fff6e8');
  // windows and roofs
  for(let x=-20;x<=-10;x+=3){const win=new THREE.Mesh(new THREE.BoxGeometry(1.8,.9,.12),mat('#8fcac5',.3));win.position.set(x,2,-12.04);scene.add(win);}
  // Football field, basketball, tennis and pool
  const field=addBox(-14,10,13,7,0.08,'#438d58');field.position.y=.08;
  const court=addBox(0,11,8,7,0.08,'#4c9bc8');court.position.y=.08;
  const tennis=addBox(12,11,7,7,0.08,'#4f9d82');tennis.position.y=.08;
  const pool=addBox(22,2,6,8,.35,'#54b4cf');pool.position.y=.1;
  // Court markings
  const lineMat=mat('#ffffff');const line=(x:number,z:number,w:number,d:number)=>{const l=new THREE.Mesh(new THREE.BoxGeometry(w,.035,d),lineMat);l.position.set(x,.19,z);scene.add(l);};
  line(-14,10,12,.06);line(-14,10,.06,7);line(0,11,7,.05);line(12,11,6,.05);
  // Trees, benches, shrubs
  for(let i=0;i<22;i++){const x=-29+(i*13%58),z=-20+((i*17)%40);if(Math.abs(x)<7&&Math.abs(z)<5)continue;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,1.1,6),mat('#8a6848'));trunk.position.set(x,.55,z);scene.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.85,1),mat(i%2?'#5e9d6b':'#77b47d'));crown.position.set(x,1.65,z);crown.castShadow=true;scene.add(crown);}
  const makeLabel=(txt:string)=>{const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d')!;ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.roundRect(8,8,496,80,22);ctx.fill();ctx.fillStyle='#365d4b';ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.fillText(txt,256,61);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));sprite.scale.set(6,1.12,1);return sprite;};
  zones.forEach(([name,x,z])=>{const label=makeLabel(name);label.position.set(x,.9,z-4.8);scene.add(label);});
  const peopleMeshes=new Map<string,THREE.Group>();
  people.forEach((p,i)=>{const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.72,4,8),mat(p.color));body.position.y=.95;body.castShadow=true;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),mat('#f3c9a7'));head.position.y=1.75;g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.39,16,8,0,Math.PI*2,0,Math.PI*.55),mat('#473a35'));hair.position.y=1.91;g.add(hair);const ring=new THREE.Mesh(new THREE.TorusGeometry(.64,.055,8,28),mat('#e1a94c'));ring.rotation.x=Math.PI/2;ring.position.y=.08;ring.visible=p.id===selectedRef.current;g.add(ring);const label=makeLabel(p.name);label.scale.set(2.8,.55,1);label.position.y=2.55;g.add(label);g.position.set(-14+i*2,0,-8);scene.add(g);peopleMeshes.set(p.id,g);g.userData.personId=p.id;});
  const player=new THREE.Group();const playerBody=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.78,4,8),mat('#164d45'));playerBody.position.y=1;player.add(playerBody);const playerHead=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),mat('#f0c6a5'));playerHead.position.y=1.8;player.add(playerHead);player.position.set(0,0,0);scene.add(player);
  const keys=new Set<string>();const down=(e:KeyboardEvent)=>{if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys.add(e.key.toLowerCase());}};const up=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());window.addEventListener('keydown',down);window.addEventListener('keyup',up);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();const click=(e:PointerEvent)=>{const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([...peopleMeshes.values()],true);if(hits.length){let obj:THREE.Object3D|null=hits[0].object;while(obj&&!obj.userData.personId)obj=obj.parent;if(obj?.userData.personId)onSelect(obj.userData.personId);}};renderer.domElement.addEventListener('click',click);
  let frame=0;let last=0;const animate=(now:number)=>{frame=requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;let x=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+moveRef.current.x;let z=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+moveRef.current.y;const len=Math.hypot(x,z);if(len>.08){x/=Math.max(1,len);z/=Math.max(1,len);player.position.x=THREE.MathUtils.clamp(player.position.x+x*dt*8,-30,30);player.position.z=THREE.MathUtils.clamp(player.position.z+z*dt*8,-21,21);player.rotation.y=Math.atan2(x,z);playerBody.position.y=1+Math.sin(now*.012)*.06;}peopleMeshes.forEach((g,id)=>{g.children[3].visible=id===selectedRef.current;g.position.y=Math.sin(now*.002+id.length)*.035;});renderer.render(scene,camera);};
  frame=requestAnimationFrame(animate);
  const resize=()=>{if(!root)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight);};const observer=new ResizeObserver(resize);observer.observe(root);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);renderer.domElement.removeEventListener('click',click);renderer.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(v=>v.dispose());else m.dispose();}});root.removeChild(renderer.domElement);};
 },[]);
 const start=(e:ReactPointerEvent<HTMLDivElement>)=>{e.currentTarget.setPointerCapture(e.pointerId);setJoystick(true);updateStick(e);};const updateStick=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();setMove({x:THREE.MathUtils.clamp((e.clientX-(r.left+r.width/2))/(r.width*.42),-1,1),y:THREE.MathUtils.clamp((e.clientY-(r.top+r.height/2))/(r.height*.42),-1,1)});};const stop=()=>{setJoystick(false);setMove({x:0,y:0});};
 return <div className="campus3d-wrap"><div className="campus3d-canvas" ref={host}/><div className="campus3d-hud">WASD / oklar ile yürü · Çalışana dokun</div><div className={'joystick '+(joystick?'active':'')} onPointerDown={start} onPointerMove={e=>{if(joystick)updateStick(e)}} onPointerUp={stop} onPointerCancel={stop}><div className="joystick-knob" style={{transform:'translate('+move.x*23+'px,'+move.y*23+'px)'}}/></div></div>;
}
