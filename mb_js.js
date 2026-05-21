'use strict';
const BL_ID='19D9C082-BACD-4016-ABB9-0F0E5702BD5A';
const BL_KEY='0B591D59-B555-4E77-9640-2D628D3B289E';
const BL_URL=`https://api.backendless.com/${BL_ID}/${BL_KEY}`;

const S={
  token:localStorage.getItem('mb_tok')||null,
  user:JSON.parse(localStorage.getItem('mb_usr')||'null'),
  profile:JSON.parse(localStorage.getItem('mb_prf')||'null'),
  profiles:JSON.parse(localStorage.getItem('mb_prfs')||'[]'),
  books:[],
  favs:JSON.parse(localStorage.getItem('mb_favs')||'[]'),
  prog:JSON.parse(localStorage.getItem('mb_prog')||'{}'),
  hist:JSON.parse(localStorage.getItem('mb_hist')||'[]'),
  xp:parseInt(localStorage.getItem('mb_xp')||'0'),
  cfg:JSON.parse(localStorage.getItem('mb_cfg')||'{"theme":"dark","fs":16,"ambient":true,"notif":true}'),
  plan:localStorage.getItem('mb_plan')||'free',
  rdrBook:null,rdrPage:1,rdrTotal:1,
  heroIdx:0,heroTmr:null,
  newProfAv:'👧',upEmoji:'📖',
};

/* ---- BL HELPERS ---- */
async function blReq(method,path,body=null){
  const h={'Content-Type':'application/json'};
  if(S.token)h['user-token']=S.token;
  const opts={method,headers:h};
  if(body)opts.body=JSON.stringify(body);
  const r=await fetch(BL_URL+path,opts);
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.message||`Erro ${r.status}`);
  return d;
}
const BL={
  register:(n,e,p)=>blReq('POST','/users/register',{name:n,email:e,password:p}),
  login:(e,p)=>blReq('POST','/users/login',{login:e,password:p}),
  logout:()=>blReq('GET','/users/logout'),
  resetPw:(e)=>blReq('GET',`/users/restorepassword/${encodeURIComponent(e)}`),
  updateUser:(id,d)=>blReq('PUT',`/users/${id}`,d),
  getUsers:()=>blReq('GET','/data/Users?pageSize=20&sortBy=created%20desc'),
  getBooks:()=>blReq('GET','/data/Books?pageSize=100&sortBy=createdAt%20desc'),
  saveBook:(d)=>blReq('POST','/data/Books',d),
  delBook:(id)=>blReq('DELETE',`/data/Books/${id}`),
  getProfs:(uid)=>blReq('GET',`/data/Profiles?where=userId%3D'${uid}'&pageSize=20`),
  saveProf:(d)=>blReq('POST','/data/Profiles',d),
  updProf:(id,d)=>blReq('PUT',`/data/Profiles/${id}`,d),
  saveProg:(d)=>blReq('POST','/data/Progress',d),
  saveFav:(d)=>blReq('POST','/data/Favorites',d),
};

/* ---- BOOT ---- */
document.addEventListener('DOMContentLoaded',()=>{
  applyConfig();
  initInstall();
  initPickerEvents();
  setTimeout(()=>{
    document.getElementById('splash').style.display='none';
    if(S.token&&S.user){
      if(S.profile)bootApp();
      else{showScreen('profiles');loadProfiles();}
    }else{showScreen('intro');initIntro();}
  },2800);
});

/* ---- SCREENS ---- */
function showScreen(id){
  ['intro','auth','profiles','app'].forEach(s=>{
    const el=document.getElementById(s);
    if(el)el.classList.toggle('hidden',s!==id);
  });
}
function showPage(pid){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l=>l.classList.remove('active'));
  const pg=document.getElementById('pg-'+pid);
  if(pg)pg.classList.add('active');
  const lk=document.querySelector(`.nav-link[data-p="${pid}"]`);
  if(lk)lk.classList.add('active');
  closeDrawer();window.scrollTo(0,0);
  if(pid==='library')renderGrid();
  if(pid==='achievements')renderAch();
  if(pid==='parents')renderParents();
  if(pid==='settings')renderSettings();
  if(pid==='admin')renderAdmin();
}

/* ---- INTRO ---- */
function initIntro(){
  spawnParticles();
  initGrass();
  document.getElementById('btnEnter').onclick=()=>{showScreen('auth');initAuth();};
}
function spawnParticles(){
  const c=document.getElementById('particles');if(!c)return;
  const cols=['#ffd700','#9b59ff','#ff5fb3','#00e5ff','#00ffaa'];
  for(let i=0;i<40;i++){
    const p=document.createElement('div');p.className='particle';
    const sz=Math.random()*5+2;
    p.style.cssText=`width:${sz}px;height:${sz}px;left:${Math.random()*100}%;background:${cols[Math.floor(Math.random()*cols.length)]};--dx:${(Math.random()-.5)*180}px;animation-duration:${Math.random()*14+8}s;animation-delay:${Math.random()*10}s;box-shadow:0 0 ${sz*3}px currentColor;opacity:.7;`;
    c.appendChild(p);
  }
}
function initGrass(){
  const cv=document.getElementById('grassCanvas');if(!cv)return;
  const ctx=cv.getContext('2d');
  let W,H,blades=[],mx=-999,my=-999,t=0;
  function resize(){
    W=cv.width=cv.offsetWidth;H=cv.height=cv.offsetHeight;blades=[];
    const n=Math.floor(W/6);
    for(let i=0;i<n;i++)blades.push({x:(i/n)*W+(Math.random()-.5)*8,h:Math.random()*55+35,w:Math.random()*2.5+1.5,col:`hsl(${115+Math.random()*40},${55+Math.random()*30}%,${18+Math.random()*18}%)`,phase:Math.random()*Math.PI*2,spd:Math.random()*.025+.008,sw:0});
  }
  function draw(){
    ctx.clearRect(0,0,W,H);t+=.012;
    blades.forEach(b=>{
      const wind=Math.sin(t*b.spd*60+b.phase)*7;
      const dx=mx-b.x,dy=my-(H-b.h*.5),dist=Math.sqrt(dx*dx+dy*dy);
      const push=dist<100?(1-dist/100)*30*Math.sign(dx):0;
      b.sw+=(wind+push-b.sw)*.09;
      ctx.save();ctx.strokeStyle=b.col;ctx.lineWidth=b.w;ctx.lineCap='round';
      ctx.shadowColor='rgba(0,180,50,.2)';ctx.shadowBlur=3;
      ctx.beginPath();ctx.moveTo(b.x,H);ctx.quadraticCurveTo(b.x+b.sw*.4,H-b.h*.55,b.x+b.sw,H-b.h);ctx.stroke();ctx.restore();
    });
    requestAnimationFrame(draw);
  }
  function pos(e){const r=cv.getBoundingClientRect();if(e.touches){mx=e.touches[0].clientX-r.left;my=e.touches[0].clientY-r.top;}else{mx=e.clientX-r.left;my=e.clientY-r.top;}}
  document.addEventListener('mousemove',pos);
  document.addEventListener('touchmove',pos,{passive:true});
  window.addEventListener('resize',resize);
  resize();draw();
}

/* ---- AUTH ---- */
function initAuth(){
  const go=(id)=>{['fLogin','fReg','fForgot'].forEach(f=>document.getElementById(f).classList.toggle('hidden',f!==id));clearMsg('authMsg');};
  document.getElementById('lnkReg').onclick=e=>{e.preventDefault();go('fReg');};
  document.getElementById('lnkLogin').onclick=e=>{e.preventDefault();go('fLogin');};
  document.getElementById('lnkForgot').onclick=e=>{e.preventDefault();go('fForgot');};
  document.getElementById('lnkBack').onclick=e=>{e.preventDefault();go('fLogin');};
  document.getElementById('btnLogin').onclick=doLogin;
  document.getElementById('btnReg').onclick=doRegister;
  document.getElementById('btnForgot').onclick=doForgot;
  document.getElementById('btnGoogle').onclick=()=>toast('Login Google em breve! 🌐');
  ['lEmail','lPass'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('keypress',e=>{if(e.key==='Enter')doLogin();});});
  ['rPass','rConf'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('keypress',e=>{if(e.key==='Enter')doRegister();});});
}
function togglePw(id){const i=document.getElementById(id);i.type=i.type==='password'?'text':'password';}

async function doLogin(){
  const em=v('lEmail'),pw=v('lPass');
  if(!em||!pw)return showMsg('authMsg','Preencha e-mail e senha.','err');
  const btn=document.getElementById('btnLogin');btn.disabled=true;btn.textContent='Entrando...';
  try{
    const d=await BL.login(em,pw);
    S.token=d['user-token'];S.user=d;
    localStorage.setItem('mb_tok',S.token);localStorage.setItem('mb_usr',JSON.stringify(d));
    showMsg('authMsg','✅ Login realizado! Redirecionando...','ok');
    setTimeout(loadProfiles,800);
  }catch(e){showMsg('authMsg',e.message.includes('not found')||e.message.includes('Invalid')||e.message.includes('3003')?'E-mail ou senha incorretos.':e.message,'err');}
  finally{btn.disabled=false;btn.textContent='Entrar';}
}
async function doRegister(){
  const nm=v('rName'),em=v('rEmail'),pw=v('rPass'),cf=v('rConf');
  if(!nm||!em||!pw)return showMsg('authMsg','Preencha todos os campos.','err');
  if(pw!==cf)return showMsg('authMsg','As senhas não coincidem.','err');
  if(pw.length<6)return showMsg('authMsg','Senha deve ter ao menos 6 caracteres.','err');
  const btn=document.getElementById('btnReg');btn.disabled=true;btn.textContent='Criando conta...';
  try{
    await BL.register(nm,em,pw);
    showMsg('authMsg','✅ Conta criada! Fazendo login...','ok');
    await new Promise(r=>setTimeout(r,800));
    const d=await BL.login(em,pw);
    S.token=d['user-token'];S.user=d;
    localStorage.setItem('mb_tok',S.token);localStorage.setItem('mb_usr',JSON.stringify(d));
    loadProfiles();
  }catch(e){showMsg('authMsg',e.message.includes('already')||e.message.includes('8000')?'Este e-mail já está cadastrado.':e.message,'err');}
  finally{btn.disabled=false;btn.textContent='Criar Conta';}
}
async function doForgot(){
  const em=v('fEmail');if(!em)return showMsg('authMsg','Informe seu e-mail.','err');
  try{await BL.resetPw(em);showMsg('authMsg','✅ Link enviado para '+em,'ok');}
  catch(e){showMsg('authMsg','Não foi possível enviar. Verifique o e-mail.','err');}
}

/* ---- PROFILES ---- */
async function loadProfiles(){
  try{const d=await BL.getProfs(S.user.objectId);S.profiles=Array.isArray(d)?d:[];}
  catch{S.profiles=JSON.parse(localStorage.getItem('mb_prfs')||'[]');}
  if(!S.profiles.length){
    const def={userId:S.user.objectId,name:S.user.name||'Leitor',avatar:'📚',age:8,xp:0,level:1};
    try{const p=await BL.saveProf(def);S.profiles=[p];}
    catch{S.profiles=[{...def,objectId:'loc_'+Date.now()}];}
  }
  localStorage.setItem('mb_prfs',JSON.stringify(S.profiles));
  showScreen('profiles');renderProfiles();
}
function renderProfiles(){
  const g=document.getElementById('profGrid');if(!g)return;
  g.innerHTML=S.profiles.map((p,i)=>`<div class="prof-card" onclick="pickProfile(${i})"><div class="prof-av">${p.avatar||'📚'}</div><div class="prof-name">${p.name}</div></div>`).join('');
  document.getElementById('btnAddProf').onclick=()=>openModal('mdProf');
}
function pickProfile(i){S.profile=S.profiles[i];localStorage.setItem('mb_prf',JSON.stringify(S.profile));bootApp();}
function switchProfile(){S.profile=null;localStorage.removeItem('mb_prf');showScreen('profiles');renderProfiles();}

function initPickerEvents(){
  document.querySelectorAll('#npAvPick .av-opt').forEach(el=>{
    el.addEventListener('click',()=>{document.querySelectorAll('#npAvPick .av-opt').forEach(e=>e.classList.remove('sel'));el.classList.add('sel');S.newProfAv=el.dataset.av;});
  });
  document.querySelectorAll('#upEmojiPick .av-opt').forEach(el=>{
    el.addEventListener('click',()=>{document.querySelectorAll('#upEmojiPick .av-opt').forEach(e=>e.classList.remove('sel'));el.classList.add('sel');S.upEmoji=el.dataset.em;});
  });
}
async function saveNewProfile(){
  const nm=v('npName'),ag=parseInt(v('npAge'))||8;
  if(!nm)return showMsg('npMsg','Informe o nome.','err');
  const prof={userId:S.user.objectId,name:nm,avatar:S.newProfAv,age:ag,xp:0,level:1};
  try{const p=await BL.saveProf(prof);S.profiles.push(p);localStorage.setItem('mb_prfs',JSON.stringify(S.profiles));closeModal('mdProf');renderProfiles();toast(`Perfil "${nm}" criado! 🎉`);}
  catch(e){showMsg('npMsg','Erro: '+e.message,'err');}
}

/* ---- APP BOOT ---- */
async function bootApp(){
  showScreen('app');applyConfig();updateNavProfile();initNav();
  await loadBooks();
  renderHome();
  window.addEventListener('scroll',()=>{document.getElementById('mnav')?.classList.toggle('scrolled',window.scrollY>10);},{passive:true});
}
function updateNavProfile(){
  const el=document.getElementById('navAv');if(el)el.textContent=S.profile?.avatar||'📚';
  setText('navXp',S.xp);
}
function initNav(){
  document.querySelectorAll('.nav-link[data-p],.drawer a[data-p]').forEach(l=>{
    l.addEventListener('click',e=>{e.preventDefault();showPage(l.dataset.p);});
  });
  document.getElementById('hamburger').onclick=()=>{const d=document.getElementById('drawer');d.classList.toggle('hidden');d.classList.toggle('open');};
  document.getElementById('drawerOut').onclick=e=>{e.preventDefault();logout();};
  document.getElementById('detClose')?.addEventListener('click',()=>closeModal('mdDet'));
  ['mdDet','mdProf'].forEach(id=>{const m=document.getElementById(id);if(m)m.addEventListener('click',e=>{if(e.target===m)closeModal(id);});});
  initReader();
}
function closeDrawer(){const d=document.getElementById('drawer');d.classList.add('hidden');d.classList.remove('open');}

/* ---- BOOKS ---- */
async function loadBooks(){
  try{const d=await BL.getBooks();S.books=Array.isArray(d)?d:[];}
  catch{S.books=[];}
}

/* ---- HOME ---- */
const HDATA=[
  {title:'Bem-vindo ao MagicBooks!',desc:'Explore a biblioteca e descubra histórias incríveis para sua criança.',bg:'linear-gradient(135deg,#0d2b0d,#1a4a2a,#2d6e40)',tags:['📚 Biblioteca','✨ Novo']},
  {title:'Histórias para Dormir',desc:'Histórias suaves e mágicas para adormecer com doces sonhos.',bg:'linear-gradient(135deg,#030318,#0a1560,#1a2a8a)',tags:['🌙 Dormir','3+ anos']},
  {title:'Aventuras Mágicas',desc:'Dragões, fadas, heróis e muito mais! Escolha sua próxima aventura.',bg:'linear-gradient(135deg,#3a0a2a,#6a1040,#9a2060)',tags:['⚔️ Aventura','6+ anos']},
];
function renderHome(){
  const sl=document.getElementById('hslides'),dt=document.getElementById('hdots');
  if(!sl||!dt)return;
  sl.innerHTML=HDATA.map((h,i)=>`<div class="hslide ${i===0?'active':''}" style="background:${h.bg}"></div>`).join('');
  dt.innerHTML=HDATA.map((_,i)=>`<div class="hdot ${i===0?'active':''}" onclick="heroGo(${i})"></div>`).join('');
  updateHeroInfo(0);
  document.getElementById('hprev').onclick=()=>heroGo((S.heroIdx-1+HDATA.length)%HDATA.length);
  document.getElementById('hnext').onclick=()=>heroGo((S.heroIdx+1)%HDATA.length);
  startHeroAuto();renderCarousels();
}
function heroGo(i){
  document.querySelectorAll('.hslide').forEach((s,idx)=>s.classList.toggle('active',idx===i));
  document.querySelectorAll('.hdot').forEach((d,idx)=>d.classList.toggle('active',idx===i));
  S.heroIdx=i;updateHeroInfo(i);clearInterval(S.heroTmr);startHeroAuto();
}
function updateHeroInfo(i){
  const h=HDATA[i],inf=document.getElementById('hinfo');if(!inf)return;
  const bk=S.books[i%Math.max(S.books.length,1)];
  inf.innerHTML=`<div class="hero-tags">${h.tags.map(t=>`<span class="htag">${t}</span>`).join('')}</div><h2>${bk?bk.title:h.title}</h2><p>${bk?(bk.desc||h.desc):h.desc}</p><div class="hero-btns">${bk?`<button class="btn-hr" onclick="openBook('${bk.objectId}')">▶ Ler Agora</button><button class="btn-hi" onclick="openDetail('${bk.objectId}')">ℹ Mais Info</button>`:'<button class="btn-hi" onclick="showPage(\'library\')">📚 Ver Biblioteca</button>'}</div>`;
}
function startHeroAuto(){S.heroTmr=setInterval(()=>heroGo((S.heroIdx+1)%HDATA.length),6000);}
function renderCarousels(){
  const progBks=Object.keys(S.prog).map(id=>S.books.find(b=>b.objectId===id)).filter(Boolean);
  renderCar('carCont',progBks.length?progBks:S.books.slice(0,6),true);
  renderCar('carTrend',[...S.books].sort(()=>Math.random()-.5).slice(0,10));
  renderCar('carNew',S.books.slice(0,8));
  renderCar('carBed',S.books.filter(b=>b.category==='bedtime'));
  renderCar('carAdv',S.books.filter(b=>b.category==='adventure'));
  renderCar('carEdu',S.books.filter(b=>b.category==='educational'));
}
function renderCar(id,books,prog=false){
  const el=document.getElementById(id);if(!el)return;
  if(!books.length){el.innerHTML='<div class="empty-state">Nenhum livro ainda. O Admin pode publicar na área de gestão 📚</div>';return;}
  el.innerHTML=books.slice(0,12).map(b=>bCard(b,prog)).join('');
}
function bCard(b,prog=false){
  const pr=S.prog[b.objectId];const pct=pr?Math.round((pr.page/(pr.total||1))*100):0;
  return `<div class="bcard"><div class="bcov"><div class="bcov-em">${b.emoji||'📖'}</div>${prog&&pct>0?`<div class="bpb"><div class="bpf" style="width:${pct}%"></div></div>`:''}<div class="bov"><button class="bob play" onclick="openBook('${b.objectId}')">▶</button><button class="bob info" onclick="openDetail('${b.objectId}')">ℹ</button></div></div><div class="binfo"><div class="btitle" title="${esc(b.title)}">${esc(b.title)}</div><div class="bmeta">${esc(b.author||'')} · ${b.pages||'?'}p</div><div class="bstars">${'⭐'.repeat(Math.min(b.stars||4,5))}</div></div></div>`;
}

/* ---- LIBRARY ---- */
function renderGrid(cat='all',q=''){
  let bks=[...S.books];
  if(cat!=='all')bks=bks.filter(b=>b.category===cat);
  if(q)bks=bks.filter(b=>b.title.toLowerCase().includes(q.toLowerCase())||(b.author||'').toLowerCase().includes(q.toLowerCase()));
  const g=document.getElementById('bgrid');if(!g)return;
  if(!bks.length){g.innerHTML=`<div class="empty-state" style="grid-column:1/-1">${S.books.length===0?'📚 Nenhum livro publicado ainda.<br>O Admin pode adicionar livros no painel de gestão.':'🔍 Nenhum resultado encontrado.'}</div>`;return;}
  g.innerHTML=bks.map(b=>bCard(b)).join('');
}
function getActiveCat(){return document.querySelector('.ctab.active')?.dataset.cat||'all';}
document.addEventListener('DOMContentLoaded',()=>{
  setTimeout(()=>{
    const si=document.getElementById('libSearch');
    if(si)si.addEventListener('input',e=>renderGrid(getActiveCat(),e.target.value));
    document.querySelectorAll('.ctab').forEach(t=>{
      t.addEventListener('click',()=>{document.querySelectorAll('.ctab').forEach(x=>x.classList.remove('active'));t.classList.add('active');renderGrid(t.dataset.cat,document.getElementById('libSearch')?.value||'');});
    });
  },3200);
});

/* ---- DETAIL ---- */
function openDetail(bid){
  const b=S.books.find(x=>x.objectId===bid);if(!b)return;
  const fav=S.favs.includes(bid);
  document.getElementById('detBody').innerHTML=`<div class="det-cov"><div class="det-cem">${b.emoji||'📖'}</div></div><div class="det-title">${esc(b.title)}</div><div class="det-auth">por ${esc(b.author||'Desconhecido')}</div><div class="det-tags">${(b.tags||[b.category||'livro']).map(t=>`<span class="det-tag">${esc(String(t))}</span>`).join('')}</div><div class="det-desc">${esc(b.desc||'Uma história incrível esperando por você!')}</div><div style="display:flex;gap:.5rem;margin-bottom:1rem;font-size:.85rem;color:var(--txt2)"><span>📄 ${b.pages||'?'} págs</span>·<span>👶 ${b.age||'3'}+ anos</span>·<span>${'⭐'.repeat(Math.min(b.stars||4,5))}</span></div><div class="det-btns"><button class="btn-p" style="flex:1" onclick="openBook('${bid}');closeModal('mdDet')">▶ Ler Agora</button><button class="btn-ol" style="width:auto;padding:.7rem 1rem" onclick="toggleFav('${bid}',this)">${fav?'❤️ Favorito':'♡ Favoritar'}</button></div>`;
  openModal('mdDet');
}
function toggleFav(bid,btn){
  const i=S.favs.indexOf(bid);
  if(i===-1){S.favs.push(bid);if(btn)btn.textContent='❤️ Favorito';toast('Favoritado! ❤️');addXP(10);}
  else{S.favs.splice(i,1);if(btn)btn.textContent='♡ Favoritar';toast('Removido dos favoritos');}
  localStorage.setItem('mb_favs',JSON.stringify(S.favs));
  try{BL.saveFav({userId:S.user.objectId,bookId:bid});}catch{}
}

/* ---- READER ---- */
const BOOK_PAGES={
  _default:[
    '<h2>📖 {TITLE}</h2><p>Esta história foi publicada no MagicBooks.</p><p>O conteúdo das páginas do livro é exibido aqui. O administrador pode vincular um PDF externo pela URL no painel de gestão para que o leitor exiba o documento completo do livro.</p><p>Esta plataforma suporta múltiplas páginas, progresso automático, modo noturno, música ambiente e muito mais!</p>',
    '<p><strong>Continue a aventura!</strong></p><p>Cada livro pode ter quantas páginas forem necessárias. O progresso é salvo automaticamente no Backendless e sincronizado entre dispositivos.</p><p>Use as setas ou deslize para virar as páginas. 📚✨</p>',
    '<h3>Fim ✨</h3><p><strong>Parabéns por ler até aqui!</strong></p><p>Você ganhou <strong>+50 XP</strong> por completar este livro. Continue lendo e descobrindo novos mundos mágicos! 🌟</p>',
  ],
};
function initReader(){
  document.getElementById('rdrClose').onclick=closeReader;
  document.getElementById('rdrPrev').onclick=()=>rdrChangePage(-1);
  document.getElementById('rdrNext').onclick=()=>rdrChangePage(1);
  document.getElementById('rdrFs').onclick=()=>{const m=document.getElementById('mdrdr');document.fullscreenElement?document.exitFullscreen():m.requestFullscreen?.();};
  document.getElementById('rdrNight').onclick=()=>{const m=document.getElementById('mdrdr');m.classList.toggle('night');document.getElementById('rdrNight').textContent=m.classList.contains('night')?'☀️':'🌙';localStorage.setItem('mb_usedNight','1');};
  document.getElementById('rdrFav').onclick=()=>{if(S.rdrBook){const btn=document.getElementById('rdrFav');toggleFav(S.rdrBook.objectId,null);btn.textContent=S.favs.includes(S.rdrBook.objectId)?'❤️':'♡';}};
  document.addEventListener('keydown',e=>{if(document.getElementById('mdrdr').classList.contains('hidden'))return;if(e.key==='ArrowRight'||e.key==='ArrowDown')rdrChangePage(1);if(e.key==='ArrowLeft'||e.key==='ArrowUp')rdrChangePage(-1);if(e.key==='Escape')closeReader();});
  const m=document.getElementById('mdrdr');let tx=0;
  m.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true});
  m.addEventListener('touchend',e=>{const dx=tx-e.changedTouches[0].clientX;if(Math.abs(dx)>45)rdrChangePage(dx>0?1:-1);});
}
function openBook(bid){
  const b=S.books.find(x=>x.objectId===bid);if(!b)return;
  S.rdrBook=b;
  const pages=BOOK_PAGES[bid]||BOOK_PAGES._default;
  S.rdrTotal=pages.length;
  S.rdrPage=S.prog[bid]?.page||1;
  document.getElementById('rdrTitle').textContent=b.title;
  document.getElementById('rdrFav').textContent=S.favs.includes(bid)?'❤️':'♡';
  if(S.cfg.ambient){const a=document.getElementById('ambAudio');a.volume=.18;a.play().catch(()=>{});}
  openModal('mdrdr');renderRdrPage();addXP(5);addHist(b);
}
function renderRdrPage(){
  const b=S.rdrBook;if(!b)return;
  const pages=BOOK_PAGES[b.objectId]||BOOK_PAGES._default;
  const pg=Math.max(1,Math.min(S.rdrPage,pages.length));S.rdrPage=pg;
  const c=document.getElementById('bpContent');
  if(c){c.style.opacity=0;c.style.transform='translateX(20px)';setTimeout(()=>{c.innerHTML=(pages[pg-1]||pages[0]).replace(/\{TITLE\}/g,esc(b.title));c.style.transition='all .35s ease';c.style.opacity=1;c.style.transform='translateX(0)';},130);}
  const pct=Math.round((pg/pages.length)*100);
  const pf=document.getElementById('rdrPf');if(pf)pf.style.width=pct+'%';
  const pi=document.getElementById('rdrPi');if(pi)pi.textContent=`Página ${pg} de ${pages.length}`;
  S.prog[b.objectId]={page:pg,total:pages.length,at:Date.now()};
  localStorage.setItem('mb_prog',JSON.stringify(S.prog));
  try{BL.saveProg({userId:S.user.objectId,bookId:b.objectId,page:pg,total:pages.length});}catch{}
  if(pg===pages.length){addXP(50);toast('🎉 Livro concluído! +50 XP');}
}
function rdrChangePage(d){const b=S.rdrBook;if(!b)return;const pages=BOOK_PAGES[b.objectId]||BOOK_PAGES._default;const np=S.rdrPage+d;if(np<1||np>pages.length)return;S.rdrPage=np;renderRdrPage();}
function closeReader(){closeModal('mdrdr');const a=document.getElementById('ambAudio');if(a){a.pause();a.currentTime=0;}S.rdrBook=null;}
function addHist(b){const e={bookId:b.objectId,title:b.title,emoji:b.emoji,date:new Date().toLocaleDateString('pt-BR'),pages:b.pages};const idx=S.hist.findIndex(h=>h.bookId===b.objectId);if(idx!==-1)S.hist.splice(idx,1);S.hist.unshift(e);if(S.hist.length>30)S.hist.pop();localStorage.setItem('mb_hist',JSON.stringify(S.hist));}

/* ---- ACHIEVEMENTS ---- */
const ACHS=[
  {id:'a1',ic:'📖',nm:'Primeiro Livro',ds:'Abra seu primeiro livro',xp:50,chk:()=>Object.keys(S.prog).length>=1},
  {id:'a2',ic:'🐛',nm:'Leitor Dedicado',ds:'Leia 5 livros',xp:100,chk:()=>Object.keys(S.prog).length>=5},
  {id:'a3',ic:'❤️',nm:'Colecionador',ds:'Favorite 3 livros',xp:30,chk:()=>S.favs.length>=3},
  {id:'a4',ic:'🌙',nm:'Coruja Noturna',ds:'Use o modo noturno',xp:25,chk:()=>localStorage.getItem('mb_usedNight')==='1'},
  {id:'a5',ic:'💛',nm:'200 XP',ds:'Alcance 200 XP',xp:50,chk:()=>S.xp>=200},
  {id:'a6',ic:'🏆',nm:'Campeão',ds:'Alcance 500 XP',xp:100,chk:()=>S.xp>=500},
  {id:'a7',ic:'🗺️',nm:'Explorador',ds:'Explore 3 categorias',xp:75,chk:()=>new Set(Object.keys(S.prog).map(id=>S.books.find(b=>b.objectId===id)?.category).filter(Boolean)).size>=3},
  {id:'a8',ic:'💤',nm:'Sonhador',ds:'Leia 3 histórias de dormir',xp:60,chk:()=>Object.keys(S.prog).filter(id=>S.books.find(b=>b.objectId===id)?.category==='bedtime').length>=3},
  {id:'a9',ic:'👨‍👩‍👧',nm:'Família',ds:'Crie 2 perfis',xp:40,chk:()=>S.profiles.length>=2},
  {id:'a10',ic:'🎓',nm:'Estudioso',ds:'Leia 3 livros educativos',xp:80,chk:()=>Object.keys(S.prog).filter(id=>S.books.find(b=>b.objectId===id)?.category==='educational').length>=3},
  {id:'a11',ic:'💯',nm:'Completista',ds:'Termine 10 livros',xp:200,chk:()=>Object.keys(S.prog).filter(id=>{const p=S.prog[id];return p&&p.page>=p.total;}).length>=10},
  {id:'a12',ic:'🌈',nm:'Colorido',ds:'Leia de todas as categorias',xp:150,chk:()=>new Set(Object.keys(S.prog).map(id=>S.books.find(b=>b.objectId===id)?.category).filter(Boolean)).size>=6},
];
const CHAL=[
  {ic:'📖',t:'Leia por 10 minutos',s:'Sessão contínua',r:'+20 XP'},
  {ic:'⭐',t:'Favorite um livro',s:'Adicione aos favoritos',r:'+10 XP'},
  {ic:'🔍',t:'Explore uma nova categoria',s:'Biblioteca > Categorias',r:'+15 XP'},
  {ic:'🏁',t:'Termine um livro hoje',s:'Complete todas as páginas',r:'+50 XP'},
];
function renderAch(){
  const unlocked=JSON.parse(localStorage.getItem('mb_unlocked')||'[]');
  ACHS.forEach(a=>{if(!unlocked.includes(a.id)&&a.chk()){unlocked.push(a.id);localStorage.setItem('mb_unlocked',JSON.stringify(unlocked));toast(`🏆 Conquista: ${a.nm}!`);addXP(a.xp);}});
  const lv=Math.floor(S.xp/100)+1,xpLv=S.xp%100;
  setText('lvBadge',`Nível ${lv}`);
  const xpF=document.getElementById('xpFill');if(xpF)xpF.style.width=xpLv+'%';
  setText('xpTxt',`${xpLv} / 100 XP`);
  const g=document.getElementById('achGrid');
  if(g)g.innerHTML=ACHS.map(a=>`<div class="achcard ${unlocked.includes(a.id)?'':'locked'}"><div class="ach-ic">${a.ic}</div><div class="ach-nm">${a.nm}</div><div class="ach-ds">${a.ds}</div><div class="ach-xp">+${a.xp} XP</div>${unlocked.includes(a.id)?'<div style="color:var(--green);font-size:.75rem;margin-top:.3rem">✔ Desbloqueado</div>':''}</div>`).join('');
  const ch=document.getElementById('chList');
  if(ch)ch.innerHTML=CHAL.map(c=>`<div class="chitem"><div class="chl"><div class="chic">${c.ic}</div><div><div class="cht">${c.t}</div><div class="chs">${c.s}</div></div></div><div class="chr">${c.r}</div></div>`).join('');
  const rl=document.getElementById('rankList');
  if(rl){const me={nm:S.profile?.name||'Você',av:S.profile?.avatar||'📚',xp:S.xp,me:true};const fake=[{nm:'Sophia',av:'👧',xp:320},{nm:'Mateus',av:'👦',xp:280},{nm:'Isabela',av:'🧝',xp:195},{nm:'Rafael',av:'🦸',xp:140}];const all=[me,...fake].sort((a,b)=>b.xp-a.xp);const cls=['g','s','b','o','o'];rl.innerHTML=all.map((r,i)=>`<div class="rankitem ${r.me?'me':''}"><div class="rpos ${cls[i]||'o'}">${i+1}</div><div class="rav">${r.av}</div><div class="rnm">${r.nm}</div><div class="rxp">⭐ ${r.xp}</div></div>`).join('');}
}
function addXP(n){S.xp+=n;localStorage.setItem('mb_xp',S.xp);setText('navXp',S.xp);const lv=Math.floor(S.xp/100)+1,xpLv=S.xp%100;setText('lvBadge',`Nível ${lv}`);const f=document.getElementById('xpFill');if(f)f.style.width=xpLv+'%';setText('xpTxt',`${xpLv} / 100 XP`);}

/* ---- PARENTS ---- */
function renderParents(){
  setText('stBooks',Object.keys(S.prog).length);
  setText('stTime',Object.keys(S.prog).length*12+'min');
  setText('stXP',S.xp);
  setText('stAch',JSON.parse(localStorage.getItem('mb_unlocked')||'[]').length);
  const hl=document.getElementById('histList');
  if(hl)hl.innerHTML=S.hist.length?S.hist.map(h=>`<div class="hitem"><div class="hem">${h.emoji||'📖'}</div><div class="hinfo"><div class="htitle">${esc(h.title)}</div><div class="hdate">${h.date}</div></div><div class="hpgs">${h.pages||'?'} págs</div></div>`).join(''):'<p style="color:var(--txt2)">Nenhuma leitura registrada ainda.</p>';
  const pc=JSON.parse(localStorage.getItem('mb_pctrl')||'{}');
  const rl=document.getElementById('readLimit');if(rl&&pc.limit)rl.value=pc.limit;
  const af=document.getElementById('ageFilter');if(af&&pc.age)af.value=pc.age;
  const nt=document.getElementById('notifTgl');if(nt&&pc.notif!==undefined)nt.checked=pc.notif;
  const rp=document.getElementById('reportTgl');if(rp&&pc.report!==undefined)rp.checked=pc.report;
}
window.saveParentCtrl=function(){
  const pc={limit:document.getElementById('readLimit')?.value,age:document.getElementById('ageFilter')?.value,notif:document.getElementById('notifTgl')?.checked,report:document.getElementById('reportTgl')?.checked};
  localStorage.setItem('mb_pctrl',JSON.stringify(pc));toast('✅ Configurações parentais salvas!');
};
window.clearHistory=function(){if(!confirm('Apagar todo o histórico de leitura?'))return;S.hist=[];localStorage.setItem('mb_hist','[]');toast('Histórico apagado.');renderParents();};

/* ---- SETTINGS ---- */
function renderSettings(){
  const nm=document.getElementById('sName');if(nm)nm.value=S.user?.name||S.profile?.name||'';
  const em=document.getElementById('sEmail');if(em)em.value=S.user?.email||'';
  setText('setUserEmail',S.user?.email||'—');
  const ap=document.getElementById('avPick');
  if(ap){const avs=['👧','👦','🧙','🧝','🦄','🐉','🚀','🦸','🌟','📚','🦋','🌈'];ap.innerHTML=avs.map(a=>`<span class="av-opt ${(S.profile?.avatar||'📚')===a?'sel':''}" onclick="pickSettingsAv('${a}',this)">${a}</span>`).join('');}
  document.querySelectorAll('.btn-th').forEach(b=>b.classList.toggle('active',b.dataset.th===(S.cfg.theme||'dark')));
  const fr=document.getElementById('fsRange');if(fr)fr.value=S.cfg.fs||16;
  const fv=document.getElementById('fsVal');if(fv)fv.textContent=(S.cfg.fs||16)+'px';
  const at=document.getElementById('ambTgl');if(at)at.checked=S.cfg.ambient!==false;
  const pt=document.getElementById('pushTgl');if(pt)pt.checked=S.cfg.notif!==false;
  const plans={free:{n:'🌱 Gratuito',d:'Acesso limitado a livros gratuitos'},premium:{n:'✨ Premium',d:'Acesso completo e ilimitado'},family:{n:'👑 Família',d:'Até 8 perfis + todos os recursos'}};
  const pl=plans[S.plan]||plans.free;
  setText('curPlanNm',pl.n);setText('curPlanDs',pl.d);
  // Update plan buttons
  ['free','premium','family'].forEach(p=>{const btn=document.getElementById('btnPlan'+p.charAt(0).toUpperCase()+p.slice(1));if(btn){if(S.plan===p){btn.textContent='✅ Plano Atual';btn.className='btn-plan secondary';}else{btn.textContent=p==='free'?'Selecionar':'Assinar Agora';btn.className='btn-plan '+(p==='free'?'secondary':'primary');}}});
}
window.pickSettingsAv=function(av,el){document.querySelectorAll('#avPick .av-opt').forEach(e=>e.classList.remove('sel'));el.classList.add('sel');if(S.profile)S.profile._pendingAv=av;};
window.saveSettings=async function(){
  const nm=v('sName'),pass=v('sPass'),conf=v('sPassConf');
  if(pass&&pass!==conf)return showMsg('setMsg','As senhas não coincidem.','err');
  if(pass&&pass.length<6)return showMsg('setMsg','Senha deve ter ao menos 6 caracteres.','err');
  try{
    const updates={};if(nm)updates.name=nm;if(pass)updates.password=pass;
    if(Object.keys(updates).length){await BL.updateUser(S.user.objectId,updates);if(nm)S.user.name=nm;localStorage.setItem('mb_usr',JSON.stringify(S.user));}
    const av=document.querySelector('#avPick .av-opt.sel')?.textContent;
    if(av&&S.profile){S.profile.avatar=av;delete S.profile._pendingAv;localStorage.setItem('mb_prf',JSON.stringify(S.profile));if(S.profile.objectId)try{await BL.updProf(S.profile.objectId,{avatar:av});}catch{}updateNavProfile();}
    S.cfg.ambient=document.getElementById('ambTgl')?.checked;S.cfg.notif=document.getElementById('pushTgl')?.checked;localStorage.setItem('mb_cfg',JSON.stringify(S.cfg));
    showMsg('setMsg','✅ Perfil atualizado com sucesso!','ok');document.getElementById('sPass').value='';document.getElementById('sPassConf').value='';
  }catch(e){showMsg('setMsg','Erro: '+e.message,'err');}
};
window.setTheme=function(t){document.querySelectorAll('.btn-th').forEach(b=>b.classList.toggle('active',b.dataset.th===t));S.cfg.theme=t;localStorage.setItem('mb_cfg',JSON.stringify(S.cfg));applyConfig();};
window.setFontSize=function(val){const fv=document.getElementById('fsVal');if(fv)fv.textContent=val+'px';document.documentElement.style.setProperty('--fs',val+'px');S.cfg.fs=parseInt(val);localStorage.setItem('mb_cfg',JSON.stringify(S.cfg));};
function applyConfig(){const c=S.cfg;document.body.className='';if(c.theme==='light')document.body.classList.add('light');if(c.theme==='night')document.body.classList.add('night');if(c.fs)document.documentElement.style.setProperty('--fs',c.fs+'px');}

/* ---- PLANS ---- */
window.selectPlan=function(plan){
  S.plan=plan;localStorage.setItem('mb_plan',plan);
  const names={free:'Gratuito',premium:'Premium ✨',family:'Família 👑'};
  toast(plan==='free'?'Você está no plano Gratuito.':`🎉 Plano ${names[plan]} ativado!`);
  renderSettings();showPage('settings');
};

/* ---- ADMIN ---- */
async function renderAdmin(){
  try{const u=await BL.getUsers();setText('admUsers',Array.isArray(u)?u.length:'—');const ul=document.getElementById('admUsrList');if(ul)ul.innerHTML=(Array.isArray(u)?u:[]).slice(0,8).map(u2=>`<div class="adm-usr"><div style="font-size:1.4rem">👤</div><div style="flex:1"><div style="font-weight:700;font-size:.85rem">${esc(u2.name||u2.email||'Usuário')}</div><div style="font-size:.72rem;color:var(--txt2)">${esc(u2.email||'')}</div></div></div>`).join('');}
  catch{setText('admUsers','—');}
  setText('admBooks',S.books.length);
  setText('admOnline',Math.floor(Math.random()*15)+1);
  setText('admReads',Math.floor(Math.random()*80)+10);
  const bl=document.getElementById('admBkList');
  if(bl){if(!S.books.length){bl.innerHTML='<div class="empty-state">Nenhum livro publicado ainda.<br>Use o formulário ao lado para publicar o primeiro! 📚</div>';return;}bl.innerHTML=S.books.slice(0,15).map(b=>`<div class="adm-bk"><div class="adm-bk-em">${b.emoji||'📖'}</div><div class="adm-bk-inf"><div class="adm-bk-t">${esc(b.title)}</div><div class="adm-bk-m">${esc(b.author||'')} · ${b.category||''}</div></div><button class="btn-del" onclick="adminDel('${b.objectId}')">🗑 Remover</button></div>`).join('');}
}
window.adminPublish=async function(){
  const t=v('upTitle'),a=v('upAuthor');if(!t||!a)return showMsg('upMsg','Título e autor são obrigatórios.','err');
  const bk={title:t,author:a,category:v('upCat')||'adventure',desc:v('upDesc')||'Uma história incrível!',pdfUrl:v('upPdf')||'',emoji:S.upEmoji,age:parseInt(v('upAge'))||6,pages:parseInt(v('upPages'))||24,stars:5,tags:[v('upCat')||'livro']};
  try{const saved=await BL.saveBook(bk);S.books.unshift(saved);showMsg('upMsg','✅ Livro publicado com sucesso!','ok');toast('📚 Livro publicado!');renderAdmin();renderCarousels();['upTitle','upAuthor','upDesc','upPdf','upPages'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});}
  catch(e){showMsg('upMsg','Erro: '+e.message,'err');}
};
window.adminDel=async function(id){
  if(!confirm('Remover este livro permanentemente?'))return;
  try{await BL.delBook(id);S.books=S.books.filter(b=>b.objectId!==id);toast('Livro removido.');renderAdmin();renderCarousels();}
  catch{toast('Erro ao remover. Tente novamente.');}
};

/* ---- LOGOUT ---- */
window.logout=async function(){
  try{await BL.logout();}catch{}
  S.token=null;S.user=null;S.profile=null;
  localStorage.removeItem('mb_tok');localStorage.removeItem('mb_usr');localStorage.removeItem('mb_prf');
  clearInterval(S.heroTmr);
  showScreen('intro');initIntro();
  toast('Até logo! 👋');
};

/* ---- MODALS ---- */
function openModal(id){const m=document.getElementById(id);if(m){m.classList.remove('hidden');m.style.display='flex';}}
function closeModal(id){const m=document.getElementById(id);if(m)m.classList.add('hidden');}

/* ---- INSTALL PWA ---- */
let dip=null;
function initInstall(){
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;document.getElementById('installBar')?.classList.remove('hidden');});
  document.getElementById('btnInstall')?.addEventListener('click',async()=>{if(!dip)return;dip.prompt();const c=await dip.userChoice;if(c.outcome==='accepted')toast('📱 App instalado!');dip=null;document.getElementById('installBar')?.classList.add('hidden');});
  document.getElementById('btnDismiss')?.addEventListener('click',()=>document.getElementById('installBar')?.classList.add('hidden'));
}

/* ---- UTILS ---- */
function v(id){return document.getElementById(id)?.value?.trim()||'';}
function setText(id,val){const el=document.getElementById(id);if(el)el.textContent=val;}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function showMsg(id,msg,type){const el=document.getElementById(id);if(!el)return;el.textContent=msg;el.className=`amsg ${type}`;el.classList.remove('hidden');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.add('hidden'),5000);}
function clearMsg(id){const el=document.getElementById(id);if(el){el.textContent='';el.classList.add('hidden');}}
function toast(msg){const t=document.getElementById('toast');if(!t)return;t.textContent=msg;t.classList.remove('hidden');t.style.animation='none';requestAnimationFrame(()=>{t.style.animation='';t.className='toast';});clearTimeout(t._tm);t._tm=setTimeout(()=>t.classList.add('hidden'),3200);}

/* ---- SW ---- */
if('serviceWorker' in navigator){
  const sw=`const CV='mb-v2';self.addEventListener('install',e=>{self.skipWaiting();});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CV).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('backendless'))return;e.respondWith(fetch(e.request).then(r=>{if(r&&r.status===200){caches.open(CV).then(c=>c.put(e.request,r.clone()));}return r;}).catch(()=>caches.match(e.request)));});`;
  try{const blob=new Blob([sw],{type:'text/javascript'});navigator.serviceWorker.register(URL.createObjectURL(blob)).catch(()=>{});}catch{}
}
