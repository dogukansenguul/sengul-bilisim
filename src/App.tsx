import { useEffect, useMemo, useState } from 'react';
import Campus3D from './Campus3D';

type Activity='Çalışıyor'|'Kahve molasında'|'Sohbet ediyor'|'Telefonla konuşuyor'|'Dinleniyor'|'Uyuyor'|'Futbol oynuyor'|'Basketbol oynuyor'|'Tenis oynuyor'|'Yüzüyor'|'Oyun oynuyor';
type Employee={id:string;name:string;role:string;team:string;color:string;accent:string;desk:string;activity:Activity;task:string;energy:number;location:string;};
const initial:Employee[]=[
 {id:'ada',name:'Ada',role:'Teknoloji Analisti',team:'Araştırma & Geliştirme',color:'#8d4de0',accent:'#c7a6ff',desk:'Analiz masası',activity:'Sohbet ediyor',location:'Kafe',task:'Henüz görev atanmadı',energy:86},
 {id:'atlas',name:'Atlas',role:'Siber Güvenlik Uzmanı',team:'Siber Güvenlik',color:'#1688e8',accent:'#86caff',desk:'Güvenlik masası',activity:'Kahve molasında',location:'Kafe',task:'Henüz görev atanmadı',energy:94},
 {id:'mira',name:'Mira',role:'Sistem Uzmanı',team:'Sistem & Altyapı',color:'#f28b19',accent:'#ffd09a',desk:'Sistem masası',activity:'Telefonla konuşuyor',location:'Oyun salonu',task:'Henüz görev atanmadı',energy:78}
];
const idleOptions:{activity:Activity;location:string}[]=[{activity:'Çalışıyor',location:'Ana ofis'},{activity:'Kahve molasında',location:'Kafe'},{activity:'Sohbet ediyor',location:'Bahçe'},{activity:'Telefonla konuşuyor',location:'Ana ofis'},{activity:'Dinleniyor',location:'Dinlenme alanı'},{activity:'Uyuyor',location:'Dinlenme alanı'},{activity:'Futbol oynuyor',location:'Futbol sahası'},{activity:'Basketbol oynuyor',location:'Basketbol sahası'},{activity:'Tenis oynuyor',location:'Tenis kortu'},{activity:'Yüzüyor',location:'Yüzme havuzu'},{activity:'Oyun oynuyor',location:'PlayStation salonu'}];
function Character({person,selected,onClick}:{person:Employee;selected:boolean;onClick:()=>void}){
 return <g className={`person ${person.activity==='Uyuyor'?'sleeping':''} ${person.activity==='Sohbet ediyor'?'chatting':''}`} onClick={onClick} role="button" aria-label={person.name+' profilini aç'} tabIndex={0}>
  <ellipse cx="0" cy="61" rx="34" ry="9" fill="#294b45" opacity=".15"/>
  <g className="person-bob">
   <ellipse cx="-24" cy="16" rx="9" ry="15" fill={person.color}/>
   <ellipse cx="24" cy="16" rx="9" ry="15" fill={person.color}/>
   <ellipse cx="0" cy="22" rx="25" ry="27" fill={person.color}/>
   <ellipse cx="-8" cy="3" rx="5" ry="3" fill={person.accent} opacity=".5"/>
   <ellipse cx="-9" cy="18" rx="7" ry="9" fill="white"/><ellipse cx="9" cy="18" rx="7" ry="9" fill="white"/>
   <circle cx="-8" cy="19" r="3.5" fill="#27333b"/><circle cx="10" cy="19" r="3.5" fill="#27333b"/>
   <circle cx="-9" cy="18" r="1.3" fill="white"/><circle cx="9" cy="18" r="1.3" fill="white"/>
   <path d="M-5 31 Q0 35 6 31" fill="none" stroke="#573c38" strokeWidth="2" strokeLinecap="round"/>
   {person.activity==='Telefonla konuşuyor'&&<g transform="translate(24,-4) rotate(15)"><rect x="-4" y="-10" width="8" height="16" rx="2" fill="#263b40"/><rect x="-2.5" y="-7" width="5" height="10" rx="1" fill="#9ee4dc"/></g>}
   {person.activity==='Uyuyor'&&<g className="zzz"><text x="27" y="-22" fontSize="14" fontWeight="bold" fill="#526d68">Z</text><text x="38" y="-35" fontSize="10" fontWeight="bold" fill="#526d68">z</text></g>}
   {person.activity==='Çalışıyor'&&<g><rect x="-20" y="42" width="40" height="7" rx="3" fill={person.accent}/></g>}
  </g>
  {selected&&<ellipse cx="0" cy="22" rx="39" ry="45" fill="none" stroke="#e1a94c" strokeWidth="3" strokeDasharray="5 4"/>}
  <g className="name-tag"><rect x="-39" y="70" width="78" height="20" rx="10" fill="#fff" stroke="#e9e4da"/><text x="0" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="#384b46">{person.name}</text></g>
 </g>
}

function CampusScene({people,selected,onSelect}:{people:Employee[];selected:string|null;onSelect:(id:string)=>void}){
 const spots:Record<string,[number,number]>={'Ana ofis':[340,245],'Kafe':[590,245],'Bahçe':[770,450],'Dinlenme alanı':[1160,240],'Futbol sahası':[360,680],'Basketbol sahası':[730,680],'Tenis kortu':[1030,680],'Yüzme havuzu':[1260,440],'PlayStation salonu':[900,245]};
 return <div className="campus-scroll"><svg className="campus-svg" viewBox="0 0 1400 900" role="img" aria-label="Şengül Bilişim şirket kampüsü">
  <rect width="1400" height="900" rx="25" fill="#dcebdc"/><path d="M0 420Q350 350 700 430T1400 410V900H0Z" fill="#a9cda7"/>
  <path d="M0 510Q350 450 700 520T1400 500" fill="none" stroke="#f3e8ca" strokeWidth="55"/><path d="M0 510Q350 450 700 520T1400 500" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="18 16"/>
  <g><rect x="150" y="95" width="390" height="280" rx="24" fill="#f7f7ee" stroke="#829b8a" strokeWidth="6"/><path d="M280 110V360M410 110V360M165 220H525" stroke="#c9d9ce" strokeWidth="9"/><rect x="185" y="130" width="75" height="48" rx="8" fill="#91c9c0"/><rect x="300" y="130" width="75" height="48" rx="8" fill="#91c9c0"/><rect x="430" y="130" width="75" height="48" rx="8" fill="#91c9c0"/><text x="345" y="78" textAnchor="middle" className="zone-title">GENEL MERKEZ · AR-GE · SİBER GÜVENLİK</text><text x="345" y="275" textAnchor="middle" className="zone-sub">AÇIK OFİS & TOPLANTI ODALARI</text></g>
  <g><rect x="600" y="105" width="190" height="180" rx="22" fill="#fff0d9" stroke="#bd9b70" strokeWidth="5"/><circle cx="650" cy="185" r="18" fill="#87b98c"/><circle cx="735" cy="185" r="18" fill="#87b98c"/><path d="M630 225H760" stroke="#d6b58d" strokeWidth="12"/><text x="695" y="85" textAnchor="middle" className="zone-title">KAFE & YEMEKHANE</text></g>
  <g><rect x="830" y="105" width="190" height="180" rx="22" fill="#eee6fb" stroke="#927bb8" strokeWidth="5"/><rect x="875" y="145" width="100" height="60" rx="7" fill="#394b62"/><rect x="883" y="152" width="84" height="44" rx="4" fill="#7dc9d5"/><text x="925" y="85" textAnchor="middle" className="zone-title">PLAYSTATION & E-SPORTS</text></g>
  <g><rect x="1060" y="105" width="250" height="180" rx="22" fill="#fff6e8" stroke="#bba98e" strokeWidth="5"/><path d="M1100 220q25-55 55 0t55 0t55 0" fill="none" stroke="#bba98e" strokeWidth="10"/><text x="1185" y="85" textAnchor="middle" className="zone-title">DİNLENME & SİNEMA</text></g>
  <g><rect x="155" y="570" width="420" height="245" rx="18" fill="#438d58" stroke="#f4fff1" strokeWidth="7"/><path d="M365 580V805M170 692H560M365 645a47 47 0 1 0 0 94a47 47 0 1 0 0-94" fill="none" stroke="#fff" strokeWidth="3"/><rect x="170" y="655" width="35" height="75" fill="none" stroke="#fff" strokeWidth="3"/><rect x="525" y="655" width="35" height="75" fill="none" stroke="#fff" strokeWidth="3"/><text x="365" y="548" textAnchor="middle" className="zone-title">FUTBOL SAHASI</text></g>
  <g><rect x="650" y="570" width="205" height="245" rx="18" fill="#4c9bc8" stroke="#fff" strokeWidth="7"/><path d="M752 580V805M665 692H840M705 580v48h95v-48M705 805v-48h95v48" fill="none" stroke="#fff" strokeWidth="3"/><circle cx="752" cy="692" r="28" fill="none" stroke="#fff" strokeWidth="3"/><text x="752" y="548" textAnchor="middle" className="zone-title">BASKETBOL SAHASI</text></g>
  <g><rect x="930" y="570" width="190" height="245" rx="18" fill="#4f9d82" stroke="#fff" strokeWidth="7"/><path d="M1025 580V805M945 692H1105M970 580v45h110v-45M970 805v-45h110v45" fill="none" stroke="#fff" strokeWidth="3"/><text x="1025" y="548" textAnchor="middle" className="zone-title">TENİS KORTU</text></g>
  <g><rect x="1170" y="350" width="180" height="235" rx="25" fill="#e7e8df" stroke="#a8b9ad" strokeWidth="5"/><rect x="1185" y="365" width="150" height="205" rx="18" fill="#54b4cf"/><path d="M1200 415q20-12 40 0t40 0t40 0M1200 485q20-12 40 0t40 0t40 0" fill="none" stroke="#d8f7f7" strokeWidth="4"/><text x="1260" y="325" textAnchor="middle" className="zone-title">YÜZME HAVUZU</text></g>
  <g><ellipse cx="770" cy="430" rx="145" ry="65" fill="#d7e6c7" stroke="#a6c18f" strokeWidth="4"/><circle cx="720" cy="420" r="20" fill="#5e9d6b"/><circle cx="815" cy="445" r="22" fill="#6eaa78"/><circle cx="780" cy="395" r="16" fill="#77b47d"/><text x="770" y="520" textAnchor="middle" className="zone-title">ZEN BAHÇESİ & SOSYAL TERAS</text></g>
  <g fill="#fff0d5" stroke="#c6b18d" strokeWidth="3"><rect x="610" y="320" width="180" height="55" rx="22"/><rect x="850" y="320" width="180" height="55" rx="22"/></g><g fill="#7e9887" fontSize="12" fontWeight="800" textAnchor="middle"><text x="700" y="353">AÇIK HAVA LOUNGE</text><text x="940" y="353">SOSYAL ALAN</text></g>
  {people.map(p=>{const pos=spots[p.location]||spots['Ana ofis'];const offset=p.id==='ada'?-38:p.id==='atlas'?0:38;return <g key={p.id} transform={'translate('+(pos[0]+offset)+' '+pos[1]+') scale(.72)'}><Character person={p} selected={selected===p.id} onClick={()=>onSelect(p.id)}/></g>})}
  <rect x="25" y="842" width="1350" height="38" rx="12" fill="#ffffffcc"/><text x="45" y="867" fontSize="12" fontWeight="900" fill="#466c55">ŞENGÜL BİLİŞİM KAMPÜSÜ</text><text x="1350" y="867" textAnchor="end" fontSize="11" fill="#6f8a78">Çalışanına iyi bak, fikirler büyüsün.</text>
 </svg></div>
}
function Icon({name}:{name:string}){const icons:Record<string,string>={office:'▦',team:'♙',report:'▤',settings:'⚙',bell:'♧',coffee:'☕',task:'＋'};return <span className="icon">{icons[name]||'•'}</span>}
export default function App(){
 const [people,setPeople]=useState(initial);
 const [selected,setSelected]=useState<string|null>(null);
 const [time,setTime]=useState(new Date());
 const [tab,setTab]=useState<'Ofis'|'Ekip'|'Günlük'|'CEO'>('Ofis');
 const [ceoQuestion,setCeoQuestion]=useState('');
 const [ceoAccessKey,setCeoAccessKey]=useState('');
 const [apiBusy,setApiBusy]=useState(false);
 const [apiStatus,setApiStatus]=useState('API anahtarı bekleniyor');
 const [ceoMessages,setCeoMessages]=useState<{id:number;from:string;text:string;time:string;status?:string}[]>([{id:1,from:'Sistem',text:'CEO Masası hazır. Sorunu yaz; ilgili çalışanı belirleyip ekip araştırması akışını başlatacağız.',time:'Şimdi',status:'Bilgi'}]);
 const [notice,setNotice]=useState('Ofis kapılarını açtık. Ekibin bugün kendi halinde takılıyor.');
 const [task,setTask]=useState('');
 const [showTask,setShowTask]=useState(false);
 const [log,setLog]=useState<string[]>(['09:00 · Şengül Bilişim ofisi açıldı.','09:02 · Ada, Atlas ve Mira mesaiye başladı.']);
 useEffect(()=>{const t=window.setInterval(()=>setTime(new Date()),1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{const t=window.setInterval(()=>{setPeople(prev=>prev.map(p=>p.task==='Henüz görev atanmadı'?(()=>{const next=idleOptions[Math.floor(Math.random()*idleOptions.length)];return {...p,activity:next.activity,location:next.location,energy:Math.max(45,Math.min(100,p.energy+(Math.random()>.5?2:-1)))}})():p));},8500);return()=>clearInterval(t)},[]);
 const active=people.filter(p=>p.activity==='Çalışıyor').length;
 const chosen=people.find(p=>p.id===selected)||null;
 const dateLabel=useMemo(()=>new Intl.DateTimeFormat('tr-TR',{weekday:'long',day:'numeric',month:'long'}).format(time),[time]);
 const nextQuotaReset=new Date(Date.UTC(time.getUTCFullYear(),time.getUTCMonth(),time.getUTCDate()+1,0,0,0));
 const resetSeconds=Math.max(0,Math.floor((nextQuotaReset.getTime()-time.getTime())/1000));
 const resetLabel=String(Math.floor(resetSeconds/3600)).padStart(2,'0')+':'+String(Math.floor((resetSeconds%3600)/60)).padStart(2,'0')+':'+String(resetSeconds%60).padStart(2,'0');
 const sendCeoQuestion=async()=>{const q=ceoQuestion.trim();if(!q||!ceoAccessKey.trim()||apiBusy)return;const lower=q.toLocaleLowerCase('tr-TR');const target=lower.includes('güven')||lower.includes('siber')||lower.includes('şifre')?people.find(p=>p.id==='atlas'):lower.includes('sistem')||lower.includes('sunucu')||lower.includes('altyapı')?people.find(p=>p.id==='mira'):people.find(p=>p.id==='ada');const stamp=time.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});setCeoMessages(prev=>[...prev,{id:Date.now(),from:'CEO',text:q,time:stamp}]);if(target)setSelected(target.id);setCeoQuestion('');setApiBusy(true);setApiStatus('AI yanıtı bekleniyor…');try{const response=await fetch('https://sengul-bilisim-api.dogukansenguul.workers.dev/ai',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${ceoAccessKey.trim()}`},body:JSON.stringify({prompt:q})});const data=await response.json();if(!response.ok)throw new Error(data?.error||data?.message||'API isteği başarısız oldu.');const answer=typeof data.answer==='string'?data.answer.trim():'';if(!answer)throw new Error('AI yanıtı boş geldi. Worker yanıt ayarını kontrol etmek gerekiyor.');setCeoMessages(prev=>[...prev,{id:Date.now()+1,from:target?.name||'Şirket AI',text:answer,time:new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),status:'AI yanıtı'}]);setApiStatus('API bağlantısı başarılı');setNotice('Şirket AI, CEO sorusunu yanıtladı.');setLog(prev=>[`${stamp} · CEO sorusu AI tarafından yanıtlandı.`,...prev]);}catch(error){const message=error instanceof Error?error.message:'Bağlantı kurulamadı.';setCeoMessages(prev=>[...prev,{id:Date.now()+2,from:'Sistem',text:`Yanıt alınamadı: ${message}`,time:new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),status:'Bağlantı hatası'}]);setApiStatus('Bağlantı hatası · Worker ayarlarını kontrol et');}finally{setApiBusy(false);}};
 const assign=()=>{if(!chosen||!task.trim())return;setPeople(prev=>prev.map(p=>p.id===chosen.id?{...p,task,activity:'Çalışıyor',location:'Ana ofis'}:p));setLog(prev=>[`${time.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})} · ${chosen.name} için yeni görev oluşturuldu: ${task}`,...prev]);setNotice(`${chosen.name} görevini aldı. Bu ilk sürümde görevler görsel simülasyondur.`);setTask('');setShowTask(false)};
 const release=(id:string)=>{const p=people.find(x=>x.id===id);if(!p)return;setPeople(prev=>prev.map(x=>x.id===id?{...x,task:'Henüz görev atanmadı',activity:'Dinleniyor',location:'Dinlenme alanı'}:x));setLog(prev=>[`${time.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})} · ${p.name} görevden çıkarıldı.`,...prev]);setNotice(`${p.name} serbest zamana döndü.`)};
 return <div className="app-shell">
  <header className="topbar">
   <div className="brand-mark">ŞB</div><div className="brand-copy"><strong>ŞENGÜL BİLİŞİM</strong><span>CEO YÖNETİM MERKEZİ</span></div>
   <div className="top-spacer"/><div className="live-pill"><i/> OFİS AÇIK</div><button className="avatar-button" aria-label="CEO profili">CEO</button>
  </header>
  <main className="main-content">
   <section className="welcome-row"><div><div className="eyebrow">{dateLabel}</div><h1>Günaydın, CEO.</h1><p>Şirketin bugün seninle birlikte. Kampüste iş, spor ve sosyal yaşam bir arada.</p></div><div className="clock-card"><span>OFİS SAATİ</span><strong>{time.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</strong></div></section>
   <section className="stats-grid">
    <div className="stat-card"><span className="stat-icon mint"><Icon name="team"/></span><div><strong>03</strong><small>EKİP ÜYESİ</small></div></div>
    <div className="stat-card"><span className="stat-icon blue"><Icon name="office"/></span><div><strong>{active.toString().padStart(2,'0')}</strong><small>AKTİF ÇALIŞAN</small></div></div>
    <div className="stat-card"><span className="stat-icon peach"><Icon name="task"/></span><div><strong>{people.filter(p=>p.task!=='Henüz görev atanmadı').length.toString().padStart(2,'0')}</strong><small>VERİLEN GÖREV</small></div></div>
   </section>
   <section className="quota-panel"><div className="quota-symbol">✦</div><div className="quota-copy"><b>ÜCRETSİZ YAPAY ZEKÂ KOTASI</b><span>Workers AI · Günlük üst sınır: 10.000 Neuron</span><small>Kullanılan miktar, Cloudflare bağlantısı tamamlanınca gösterilecek.</small></div><div className="quota-reset"><small>YENİLENMEYE KALAN</small><strong>{resetLabel}</strong><span>Her gün 03:00 · Türkiye saati</span></div></section>
   <section className="office-section">
    <div className="section-heading"><div><div className="eyebrow">ŞİRKET MERKEZİ</div><h2>Şirket kampüsü</h2></div><div className="live-caption"><span className="pulse-dot"/> CANLI SİMÜLASYON</div></div>
    <div className="office-frame"><div className="scene-toolbar"><span><i/> Şengül Bilişim · 3D kampüs</span><span>Mobil: joystick · Bilgisayar: WASD / oklar</span></div><Campus3D people={people} selected={selected} onSelect={setSelected}/><div className="scene-hint">3D kampüste gez · Çalışanlara dokunarak profillerini aç.</div></div>
   </section>
   <section className="lower-grid">
    <div className="panel team-panel"><div className="panel-title"><div><div className="eyebrow">İNSAN KAYNAKLARI</div><h3>Ekibin</h3></div><span className="count-badge">03 KİŞİ</span></div>
     {people.map(p=><button className={`employee-row ${selected===p.id?'chosen':''}`} key={p.id} onClick={()=>setSelected(p.id)}><span className="mini-avatar" style={{background:p.color}}><i/></span><span className="employee-info"><b>{p.name}</b><small>{p.role}</small></span><span className="employee-state"><i className={p.activity==='Çalışıyor'?'working':''}/>{p.activity}</span></button>)}
    </div>
    <div className="panel pulse-panel"><div className="panel-title"><div><div className="eyebrow">OFİSİN NABZI</div><h3>Şu an neler oluyor?</h3></div><span className="pulse-dot"/></div><p className="notice-text">{notice}</p><div className="activity-mini">{people.slice(0,3).map(p=><div key={p.id}><span className="mini-dot" style={{background:p.color}}/><b>{p.name}</b><span>{p.activity}</span></div>)}</div></div>
   </section>
   {chosen&&<section className="profile-panel panel"><div className="profile-main"><span className="profile-avatar" style={{background:chosen.color}}><i/><i/></span><div><div className="eyebrow">ÇALIŞAN KARTI</div><h3>{chosen.name}</h3><p>{chosen.role} · {chosen.team}</p></div><button className="close-button" onClick={()=>setSelected(null)}>×</button></div><div className="profile-details"><div><small>ŞU AN</small><b>{chosen.activity}</b></div><div><small>BULUNDUĞU ALAN</small><b>{chosen.location}</b></div><div><small>ENERJİ</small><b>{chosen.energy}%</b></div></div><div className="profile-task"><span><b>Görev:</b> {chosen.task}</span><div>{chosen.task==='Henüz görev atanmadı'?<button className="primary-button" onClick={()=>setShowTask(true)}>Görev ver</button>:<button className="soft-button" onClick={()=>release(chosen.id)}>Görevi bitir</button>}</div></div>{showTask&&<div className="task-form"><input value={task} onChange={e=>setTask(e.target.value)} placeholder="Örn. Windows güvenlik duyurularını incele"/><button className="primary-button" onClick={assign} disabled={!task.trim()}>Ata</button></div>}</section>}
   {tab==='CEO'&&<section className="panel ceo-panel"><div className="panel-title"><div><div className="eyebrow">CEO İLETİŞİM MERKEZİ</div><h3>CEO Masası</h3></div><span className="count-badge">YÖNETİM</span></div><p className="ceo-intro">Sorunu doğrudan yaz. Sistem ilgili çalışanı belirlesin; ekip araştırması, toplantı ve yönetici raporu akışını buradan takip et.</p><div className="ceo-thread">{ceoMessages.map(m=><div className={`ceo-message ${m.from==='CEO'?'from-ceo':'from-system'}`} key={m.id}><div className="ceo-message-meta"><b>{m.from}</b><span>{m.time}</span></div><p>{m.text}</p>{m.status&&<small>{m.status}</small>}</div>)}</div><div className="ceo-key-row"><label htmlFor="ceo-key">CEO erişim anahtarı</label><input id="ceo-key" type="password" autoComplete="off" value={ceoAccessKey} onChange={e=>setCeoAccessKey(e.target.value)} placeholder="Cloudflare Secret değerini buraya gir"/><small>Bu anahtar yalnızca bu oturumun belleğinde tutulur; GitHub'a kaydedilmez. Sayfayı yenileyince yeniden girmen gerekir.</small><span className="ceo-api-status">{apiBusy?"● İstek gönderiliyor":apiStatus}</span></div><div className="ceo-compose"><textarea value={ceoQuestion} onChange={e=>setCeoQuestion(e.target.value)} placeholder="Örn. Siber güvenlik ekibinin son durumunu ve açık riskleri öğrenmek istiyorum." rows={3}/><button className="primary-button" onClick={sendCeoQuestion} disabled={!ceoQuestion.trim()||!ceoAccessKey.trim()||apiBusy}>{apiBusy?"Yanıt bekleniyor…":"Soruyu ilet"} <span>➤</span></button></div><div className="ceo-footnote">Bu bağlantı gerçek Workers AI yanıtı üretir. Çalışan adına verilen yanıt AI asistanının simüle edilmiş ekip değerlendirmesidir; çalışanlar arasında gerçek toplantı veya bağımsız ajan çalışması henüz etkin değildir.</div><div className="ceo-shortcuts"><b>Hızlı başlangıç</b><button onClick={()=>setCeoQuestion('Siber güvenlik ekibinin mevcut risklerini ve alınan önlemleri raporla.')}>Siber güvenlik raporu</button><button onClick={()=>setCeoQuestion('Altyapı sistemlerinin durumunu ve bekleyen sorunları öğren.')}>Altyapı durumu</button><button onClick={()=>setCeoQuestion('Devam eden Ar-Ge çalışmalarını ve sonraki adımları özetle.')}>Ar-Ge ilerlemesi</button></div></section>}
   <nav className="bottom-nav">{(['Ofis','CEO','Ekip','Günlük'] as const).map((x,i)=><button key={x} className={tab===x?'active':''} onClick={()=>{setTab(x);if(x==='Ekip')setSelected('ada');if(x==='Ofis')setSelected(null)}}><span>{['⌂','✉','♙','▤'][i]}</span>{x}</button>)}</nav>
   {tab==='Günlük'&&<section className="panel log-panel"><div className="eyebrow">ŞİRKET GÜNLÜĞÜ</div><h3>Bugünün kayıtları</h3>{log.map((l,i)=><p key={i}>{l}</p>)}</section>}
  </main>
  <footer>ŞENGÜL BİLİŞİM <span>·</span> Kendi şirketinin, kendi hikâyen.</footer>
 </div>
}
