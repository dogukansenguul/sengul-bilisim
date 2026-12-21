import { useEffect, useMemo, useState } from 'react';

type Activity='Çalışıyor'|'Kahve molasında'|'Sohbet ediyor'|'Telefonla konuşuyor'|'Dinleniyor'|'Uyuyor';
type Employee={id:string;name:string;role:string;team:string;color:string;accent:string;desk:string;activity:Activity;task:string;energy:number;};
const initial:Employee[]=[
 {id:'ada',name:'Ada',role:'Teknoloji Analisti',team:'Araştırma & Geliştirme',color:'#8d4de0',accent:'#c7a6ff',desk:'Analiz masası',activity:'Sohbet ediyor',task:'Henüz görev atanmadı',energy:86},
 {id:'atlas',name:'Atlas',role:'Siber Güvenlik Uzmanı',team:'Siber Güvenlik',color:'#1688e8',accent:'#86caff',desk:'Güvenlik masası',activity:'Kahve molasında',task:'Henüz görev atanmadı',energy:94},
 {id:'mira',name:'Mira',role:'Sistem Uzmanı',team:'Sistem & Altyapı',color:'#f28b19',accent:'#ffd09a',desk:'Sistem masası',activity:'Telefonla konuşuyor',task:'Henüz görev atanmadı',energy:78}
];
const idle:Activity[]=['Çalışıyor','Kahve molasında','Sohbet ediyor','Telefonla konuşuyor','Dinleniyor','Uyuyor'];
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
function OfficeScene({people,selected,onSelect}:{people:Employee[];selected:string|null;onSelect:(id:string)=>void}){
 return <svg className="office-svg" viewBox="0 0 900 620" role="img" aria-label="Şengül Bilişim izometrik ofis planı">
  <defs>
   <linearGradient id="floor" x2="0" y2="1"><stop stopColor="#fffefa"/><stop offset="1" stopColor="#e9e6dc"/></linearGradient>
   <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#f8f8f1"/><stop offset="1" stopColor="#d9e5df"/></linearGradient>
   <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <ellipse cx="450" cy="555" rx="360" ry="36" fill="#254f49" opacity=".13" filter="url(#shadow)"/>
  <path d="M90 190 450 25 810 190 450 385Z" fill="#c7d9d2" stroke="#b8cbc3" strokeWidth="3"/>
  <path d="M90 190 450 385 450 515 90 320Z" fill="url(#wall)" stroke="#cbd8d1" strokeWidth="3"/>
  <path d="M810 190 450 385 450 515 810 320Z" fill="#e7eee8" stroke="#cbd8d1" strokeWidth="3"/>
  <path d="M90 190 450 385 810 190 810 320 450 515 90 320Z" fill="url(#floor)" stroke="#d2d8cf" strokeWidth="4"/>
  <g opacity=".92">
   <path d="M130 195 270 119 270 213 130 289Z" fill="#b9d7d6" stroke="#fff" strokeWidth="8"/>
   <path d="M286 111 420 51 420 146 286 205Z" fill="#c6e0dc" stroke="#fff" strokeWidth="8"/>
   <path d="M480 55 610 115 610 211 480 151Z" fill="#c3dfda" stroke="#fff" strokeWidth="8"/>
   <path d="M630 124 770 199 770 292 630 217Z" fill="#b9d7d6" stroke="#fff" strokeWidth="8"/>
  </g>
  <g className="decor">
   <path d="M465 95 465 155" stroke="#b9c7bf" strokeWidth="5"/>
   <path d="M465 95 Q440 62 454 47 Q478 58 465 95 M466 98 Q493 61 508 77 Q499 102 466 98" fill="#6eaa75"/>
   <path d="M450 154 482 154 478 183 454 183Z" fill="#e6c9a9"/>
   <path d="M185 322 216 338 216 371 185 354Z" fill="#d7b99a"/><path d="M185 322 216 338 247 321 216 305Z" fill="#e7cfb7"/>
   <path d="M674 319 704 335 704 369 674 352Z" fill="#d7b99a"/><path d="M674 319 704 335 734 318 704 302Z" fill="#e7cfb7"/>
  </g>
  <g className="desks">
   <g transform="translate(265 260)">
    <path d="M-95 0 0-52 102 0 5 55Z" fill="#fff" stroke="#d9d5cb" strokeWidth="3"/>
    <path d="M-82 8 5 56 5 80-82 32Z" fill="#e8e5dc"/><path d="M5 56 102 8 102 31 5 80Z" fill="#d8d8d0"/>
    <rect x="-8" y="-43" width="17" height="34" rx="2" fill="#687c7a" transform="skewY(-27)"/><path d="M-20-8 4-21 27-8 3 5Z" fill="#899a95"/>
    <rect x="-63" y="-3" width="28" height="15" rx="2" fill="#9ac6bd" transform="rotate(27)"/>
   </g>
   <g transform="translate(635 265)">
    <path d="M-95 0 0-52 102 0 5 55Z" fill="#fff" stroke="#d9d5cb" strokeWidth="3"/>
    <path d="M-82 8 5 56 5 80-82 32Z" fill="#e8e5dc"/><path d="M5 56 102 8 102 31 5 80Z" fill="#d8d8d0"/>
    <rect x="-8" y="-43" width="17" height="34" rx="2" fill="#687c7a" transform="skewY(-27)"/><path d="M-20-8 4-21 27-8 3 5Z" fill="#899a95"/>
    <rect x="-63" y="-3" width="28" height="15" rx="2" fill="#9ac6bd" transform="rotate(27)"/>
   </g>
   <g transform="translate(450 405)">
    <path d="M-100 0 0-54 105 0 5 58Z" fill="#fff" stroke="#d9d5cb" strokeWidth="3"/>
    <path d="M-87 8 5 59 5 82-87 32Z" fill="#e8e5dc"/><path d="M5 59 105 8 105 31 5 82Z" fill="#d8d8d0"/>
    <rect x="-8" y="-45" width="18" height="36" rx="2" fill="#687c7a" transform="skewY(-27)"/><path d="M-20-8 4-21 27-8 3 5Z" fill="#899a95"/>
    <rect x="49" y="-5" width="25" height="13" rx="2" fill="#9ac6bd" transform="rotate(-27)"/>
   </g>
  </g>
  <g className="chairs" fill="#b9c6bf" stroke="#95a89f" strokeWidth="3">
   <path d="M218 296q-20-17-5-37l30 17 8 26Z"/><path d="M702 297q20-17 5-37l-30 17-8 26Z"/><path d="M398 448q-20-17-5-37l30 17 8 26Z"/>
  </g>
  <g className="lounge">
   <path d="M115 375 185 340 257 380 187 419Z" fill="#b7d9cd"/><path d="M115 375 187 419 187 455 115 410Z" fill="#83b7a6"/><path d="M187 419 257 380 257 416 187 455Z" fill="#9ac8b8"/>
   <path d="M133 373 185 345 235 373 183 402Z" fill="#e4f0e9"/>
   <path d="M640 405 700 373 758 405 698 439Z" fill="#e4c6a7"/><path d="M640 405 698 439 698 466 640 432Z" fill="#cda987"/><path d="M698 439 758 405 758 432 698 466Z" fill="#d9b795"/>
   <path d="M730 346 755 332 780 347 755 361Z" fill="#fff"/><path d="M755 361 780 347 780 377 755 391Z" fill="#d5e4dc"/>
  </g>
  <g className="plant">
   <path d="M520 215 544 202 567 215 544 228Z" fill="#d9bda0"/><path d="M520 215 544 228 544 250 520 237Z" fill="#c5a487"/><path d="M544 228 567 215 567 237 544 250Z" fill="#b99072"/>
   <path d="M544 214Q518 185 531 170Q550 178 544 214M544 214Q560 174 578 187Q573 207 544 214M543 211Q537 167 555 160Q568 183 543 211" fill="#5f9d70"/>
  </g>
  {people.map((p,i)=><g key={p.id} transform={`translate(${i===0?265:i===1?635:450} ${i===0?209:i===1?214:355})`}><Character person={p} selected={selected===p.id} onClick={()=>onSelect(p.id)}/></g>)}
  <g className="room-labels" fontSize="12" fontWeight="700" fill="#779087"><text x="154" y="468">SOSYAL ALAN</text><text x="660" y="485">MOLA KÖŞESİ</text><text x="399" y="495">ORTAK ÇALIŞMA</text></g>
 </svg>
}
function Icon({name}:{name:string}){const icons:Record<string,string>={office:'▦',team:'♙',report:'▤',settings:'⚙',bell:'♧',coffee:'☕',task:'＋'};return <span className="icon">{icons[name]||'•'}</span>}
export default function App(){
 const [people,setPeople]=useState(initial);
 const [selected,setSelected]=useState<string|null>(null);
 const [time,setTime]=useState(new Date());
 const [tab,setTab]=useState<'Ofis'|'Ekip'|'Günlük'>('Ofis');
 const [notice,setNotice]=useState('Ofis kapılarını açtık. Ekibin bugün kendi halinde takılıyor.');
 const [task,setTask]=useState('');
 const [showTask,setShowTask]=useState(false);
 const [log,setLog]=useState<string[]>(['09:00 · Şengül Bilişim ofisi açıldı.','09:02 · Ada, Atlas ve Mira mesaiye başladı.']);
 useEffect(()=>{const t=window.setInterval(()=>setTime(new Date()),1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{const t=window.setInterval(()=>{setPeople(prev=>prev.map(p=>p.task==='Henüz görev atanmadı'?{...p,activity:idle[Math.floor(Math.random()*idle.length)],energy:Math.max(45,Math.min(100,p.energy+(Math.random()>.5?2:-1)))}:p));},8500);return()=>clearInterval(t)},[]);
 const active=people.filter(p=>p.activity==='Çalışıyor').length;
 const chosen=people.find(p=>p.id===selected)||null;
 const dateLabel=useMemo(()=>new Intl.DateTimeFormat('tr-TR',{weekday:'long',day:'numeric',month:'long'}).format(time),[time]);
 const assign=()=>{if(!chosen||!task.trim())return;setPeople(prev=>prev.map(p=>p.id===chosen.id?{...p,task,activity:'Çalışıyor'}:p));setLog(prev=>[`${time.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})} · ${chosen.name} için yeni görev oluşturuldu: ${task}`,...prev]);setNotice(`${chosen.name} görevini aldı. Bu ilk sürümde görevler görsel simülasyondur.`);setTask('');setShowTask(false)};
 const release=(id:string)=>{const p=people.find(x=>x.id===id);if(!p)return;setPeople(prev=>prev.map(x=>x.id===id?{...x,task:'Henüz görev atanmadı',activity:'Dinleniyor'}:x));setLog(prev=>[`${time.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})} · ${p.name} görevden çıkarıldı.`,...prev]);setNotice(`${p.name} serbest zamana döndü.`)};
 return <div className="app-shell">
  <header className="topbar">
   <div className="brand-mark">ŞB</div><div className="brand-copy"><strong>ŞENGÜL BİLİŞİM</strong><span>CEO YÖNETİM MERKEZİ</span></div>
   <div className="top-spacer"/><div className="live-pill"><i/> OFİS AÇIK</div><button className="avatar-button" aria-label="CEO profili">CEO</button>
  </header>
  <main className="main-content">
   <section className="welcome-row"><div><div className="eyebrow">{dateLabel}</div><h1>Günaydın, CEO.</h1><p>Şirketin bugün seninle birlikte. Ofiste neler oluyor, bir göz atalım.</p></div><div className="clock-card"><span>OFİS SAATİ</span><strong>{time.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</strong></div></section>
   <section className="stats-grid">
    <div className="stat-card"><span className="stat-icon mint"><Icon name="team"/></span><div><strong>03</strong><small>EKİP ÜYESİ</small></div></div>
    <div className="stat-card"><span className="stat-icon blue"><Icon name="office"/></span><div><strong>{active.toString().padStart(2,'0')}</strong><small>AKTİF ÇALIŞAN</small></div></div>
    <div className="stat-card"><span className="stat-icon peach"><Icon name="task"/></span><div><strong>{people.filter(p=>p.task!=='Henüz görev atanmadı').length.toString().padStart(2,'0')}</strong><small>VERİLEN GÖREV</small></div></div>
   </section>
   <section className="office-section">
    <div className="section-heading"><div><div className="eyebrow">ŞİRKET MERKEZİ</div><h2>Ofis kat planı</h2></div><div className="live-caption"><span className="pulse-dot"/> CANLI SİMÜLASYON</div></div>
    <div className="office-frame"><div className="scene-toolbar"><span><i/> Şengül Bilişim · Açık ofis</span><span>İzometrik görünüm</span></div><OfficeScene people={people} selected={selected} onSelect={setSelected}/><div className="scene-hint">Bir çalışana dokun, ekibini tanı.</div></div>
   </section>
   <section className="lower-grid">
    <div className="panel team-panel"><div className="panel-title"><div><div className="eyebrow">İNSAN KAYNAKLARI</div><h3>Ekibin</h3></div><span className="count-badge">03 KİŞİ</span></div>
     {people.map(p=><button className={`employee-row ${selected===p.id?'chosen':''}`} key={p.id} onClick={()=>setSelected(p.id)}><span className="mini-avatar" style={{background:p.color}}><i/></span><span className="employee-info"><b>{p.name}</b><small>{p.role}</small></span><span className="employee-state"><i className={p.activity==='Çalışıyor'?'working':''}/>{p.activity}</span></button>)}
    </div>
    <div className="panel pulse-panel"><div className="panel-title"><div><div className="eyebrow">OFİSİN NABZI</div><h3>Şu an neler oluyor?</h3></div><span className="pulse-dot"/></div><p className="notice-text">{notice}</p><div className="activity-mini">{people.slice(0,3).map(p=><div key={p.id}><span className="mini-dot" style={{background:p.color}}/><b>{p.name}</b><span>{p.activity}</span></div>)}</div></div>
   </section>
   {chosen&&<section className="profile-panel panel"><div className="profile-main"><span className="profile-avatar" style={{background:chosen.color}}><i/><i/></span><div><div className="eyebrow">ÇALIŞAN KARTI</div><h3>{chosen.name}</h3><p>{chosen.role} · {chosen.team}</p></div><button className="close-button" onClick={()=>setSelected(null)}>×</button></div><div className="profile-details"><div><small>ŞU AN</small><b>{chosen.activity}</b></div><div><small>ÇALIŞMA ALANI</small><b>{chosen.desk}</b></div><div><small>ENERJİ</small><b>{chosen.energy}%</b></div></div><div className="profile-task"><span><b>Görev:</b> {chosen.task}</span><div>{chosen.task==='Henüz görev atanmadı'?<button className="primary-button" onClick={()=>setShowTask(true)}>Görev ver</button>:<button className="soft-button" onClick={()=>release(chosen.id)}>Görevi bitir</button>}</div></div>{showTask&&<div className="task-form"><input value={task} onChange={e=>setTask(e.target.value)} placeholder="Örn. Windows güvenlik duyurularını incele"/><button className="primary-button" onClick={assign} disabled={!task.trim()}>Ata</button></div>}</section>}
   <nav className="bottom-nav">{(['Ofis','Ekip','Günlük'] as const).map((x,i)=><button key={x} className={tab===x?'active':''} onClick={()=>{setTab(x);if(x==='Ekip')setSelected('ada');if(x==='Ofis')setSelected(null)}}><span>{['⌂','♙','▤'][i]}</span>{x}</button>)}</nav>
   {tab==='Günlük'&&<section className="panel log-panel"><div className="eyebrow">ŞİRKET GÜNLÜĞÜ</div><h3>Bugünün kayıtları</h3>{log.map((l,i)=><p key={i}>{l}</p>)}</section>}
  </main>
  <footer>ŞENGÜL BİLİŞİM <span>·</span> Kendi şirketinin, kendi hikâyen.</footer>
 </div>
}
