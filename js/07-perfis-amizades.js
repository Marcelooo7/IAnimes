// Perfis e amizades. PROTÓTIPO: tudo fica neste navegador. Para virar site, troque o objeto "dados" por chamadas a um servidor.
(()=>{
const CAMPOS=['foto','capa','frase','moldura','cx','cy','cz'];
const dados={
 ler:k=>bancoGif('readonly',s=>s.get(k)),
 salvar:(k,v)=>bancoGif('readwrite',s=>s.put(v,k)),
 perfis:async()=>(await bancoGif('readonly',s=>s.getAll())).filter(v=>v&&v.uid),
 seguidas:()=>{const l=localStorage.getItem('seguindo');if(l)return JSON.parse(l);
  // converte as amizades da versão anterior
  return JSON.parse(localStorage.getItem('amizades')||'[]').flatMap(a=>a.ok?[{de:a.de,para:a.para},{de:a.para,para:a.de}]:[{de:a.de,para:a.para}])},
 guardar:l=>localStorage.setItem('seguindo',JSON.stringify(l))};
let cache=[];
const uidDe=id=>{const m=ler('uids');if(!m[id]){m[id]=Math.random().toString(36).slice(2,10);gravar0('uids',m)}return m[id]};
const eu=()=>conta?uidDe(euId()):'';
// Cada conta tem o seu perfil; depois de sincronizar, publica a parte que os outros podem ver
let fila=Promise.resolve();
const sincronizar=()=>fila=fila.then(async()=>{
 if(!conta)return;const id=euId();
 for(const n of ['foto','pagina'])if(perfil[n]==='idb'){const d=await dados.ler(n);if(d)perfil[n]=d;else delete perfil[n]}
 if(perfil.dono&&perfil.dono!==id){
  const antigo={};CAMPOS.forEach(k=>{antigo[k]=perfil[k];delete perfil[k]});await dados.salvar('pf:'+perfil.dono,antigo);
  Object.entries(await dados.ler('pf:'+id)||{}).forEach(([k,v])=>{if(v!==undefined)perfil[k]=v});
  perfil.dono=id;gravarAntes('perfil',perfil);if(location.hash==='#perfil')render()}
 else if(!perfil.dono){perfil.dono=id;gravarAntes('perfil',perfil)}
 trocarCurtidas(uidDe(id));trocarCanais(uidDe(id));
 const p={uid:uidDe(id),nick:meuNick(),mostrar:!!ler('mostrar')[uidDe(id)]};p.curtidas=p.mostrar?Object.keys(curt):[];p.quando=p.mostrar?{...curt}:{};
 p.pontos=p.mostrar?Math.min(20,Object.values(curt).filter(semana).length):0;
 p.canais=Object.keys(insc).filter(k=>insc[k]);p.vitrine=ler('vitrine')[p.uid]||[];CAMPOS.forEach(k=>p[k]=perfil[k]);await dados.salvar('pub:'+p.uid,p);cache=await dados.perfis();
}).catch(()=>avisar('Não deu para atualizar seu perfil público.'));
const trocarCurtidas=u=>{const m=ler('curtidas'),dono=ler('curtDono').u;if(dono===u)return;
 if(dono){Object.keys(curt).forEach(k=>delete curt[k]);Object.assign(curt,m[u]||{});gravar0('curt',curt)}
 m[u]={...curt};gravar0('curtidas',m);gravar0('curtDono',{u})};
const trocarCanais=u=>{const m=ler('canaisDe'),dono=ler('canaisDono').u;if(dono===u)return;
 if(dono){Object.keys(insc).forEach(k=>delete insc[k]);Object.assign(insc,m[u]||{});gravar0('insc',insc)}
 m[u]={...insc};gravar0('canaisDe',m);gravar0('canaisDono',{u})};
const gravarAntes=gravar;
gravar=(k,v)=>{gravarAntes(k,v);
 if(k==='curt'&&conta){const m=ler('curtidas');m[eu()]={...v};gravar0('curtidas',m)}
 if(k==='insc'&&conta){const m=ler('canaisDe');m[eu()]={...v};gravar0('canaisDe',m)}
 if(k==='perfil'||k==='curt'||k==='insc')sincronizar()};
const entrarAntes=entrarComo;
entrarComo=nova=>{entrarAntes(nova);sincronizar().then(()=>{if(location.hash!=='#feed')render()})};
const segue=(a,b)=>dados.seguidas().some(x=>x.de===a&&x.para===b);
const botoes=u=>{if(u===eu())return '';const s=!!conta&&segue(eu(),u),volta=!!conta&&segue(u,eu());
 return `${s&&volta?'<span class="mut">Amigos</span>':''}<button type="button" class="${s?'':'main'}" data-pessoa="${u}" aria-pressed="${s}">${s?'Deixar de seguir':volta?'Seguir de volta':'Seguir'}</button>`};
window.nomeLink=(email,n)=>`<a href="#u-${uidDe(email)}">${n}</a>`;
window.curtidoPor=id=>conta&&ler('mostrar')[eu()]?cache.filter(p=>p.uid!==eu()&&p.mostrar&&segue(eu(),p.uid)&&(p.curtidas||[]).includes(id)):[];
const mini=p=>`<span class="cm-av mold-${esc(p.moldura||'')}">${p.foto?`<img src="${esc(p.foto)}" alt="">`:esc(p.nick[0].toUpperCase())}</span>`;
const linha=p=>`<div class="amg"><a href="#u-${p.uid}">${mini(p)}${esc(p.nick)}</a>${botoes(p.uid)}</div>`;
async function noPerfil(){
 const atv=document.getElementById('atv');if(!atv||document.getElementById('amigos'))return;
 const box=document.createElement('div');box.id='amigos';document.getElementById('seguidos').after(box);
 if(!conta){box.innerHTML='<h2>Seguidores</h2><p class="mut">Entre em uma conta para ver seus seguidores.</p>';return}
 await sincronizar();const todos=await dados.perfis();
 const seg=todos.filter(p=>p.uid!==eu()&&segue(p.uid,eu()));
 box.innerHTML=`<h2>Seguidores (${seg.length})</h2>${seg.map(linha).join('')||'<p class="mut">Ninguém segue você ainda.</p>'}<div class="row" style="justify-content:center"><a class="btn" href="#u-${eu()}">Ver meu perfil público</a></div><label class="amg"><input type="checkbox" id="mostrar" style="flex:none;min-width:0" ${ler('mostrar')[eu()]?'checked':''}> <span>Meus seguidores podem ver o que eu curto<br><small class="mut">Quanto mais curtidas, mais o seu perfil aparece em Perfis em destaque.</small></span></label>`;
 box.querySelector('#mostrar').onchange=e=>{const m=ler('mostrar');m[eu()]=e.target.checked;gravar0('mostrar',m);sincronizar()}}
function noInicio(){
 const hero=app.querySelector('.hero');if(!hero||document.getElementById('rede'))return;
 const destaque=cache.filter(p=>p.pontos&&p.uid!==eu()&&!(conta&&segue(eu(),p.uid))).sort((a,b)=>b.pontos-a.pontos).slice(0,6);
 hero.insertAdjacentHTML('afterend',`<section id="rede">${destaque.length?`<h2>Perfis em destaque</h2>${destaque.map(p=>`<div class="amg"><a href="#u-${p.uid}">${mini(p)}<span>${esc(p.nick)}<br><small class="mut">${p.pontos} ${p.pontos===1?'curtida':'curtidas'} na semana</small></span></a></div>`).join('')}`:''}</section>`)}
const grade=l=>l.length?`<div class="grid">${l.map(a=>`<a href="#serie-${a.id}"><div class="cover" style="background-image:${fundo(a).replace(/"/g,'')}">${esc(a.titulo)}</div></a>`).join('')}</div>`:'<p class="mut">Nenhum anime escolhido.</p>';
// Botão ao lado de "Apoiar o IAnimes", na página da série
function naSerie(){
 const s=SERIES.find(x=>location.hash==='#serie-'+x.id),depois=app.querySelector('.apoia-ian');if(!s||!depois||document.getElementById('vitrine'))return;
 const b=document.createElement('button');b.id='vitrine';b.type='button';
 const pintar=()=>{const tem=!!conta&&(ler('vitrine')[eu()]||[]).includes(s.id);b.setAttribute('aria-pressed',tem);b.className=tem?'main':'';b.textContent=tem?'✓ Aparece no seu perfil':'Mostrar no meu perfil o anime'};
 b.onclick=()=>{if(!logado())return;const m=ler('vitrine'),l=m[eu()]||[];m[eu()]=l.includes(s.id)?l.filter(x=>x!==s.id):[...l,s.id];gravar0('vitrine',m);pintar();sincronizar();avisar(m[eu()].includes(s.id)?'✓ Anime no seu perfil':'Removido do seu perfil')};
 pintar();depois.after(b)}
async function telaSocial(h){
 await sincronizar();const todos=await dados.perfis();if(location.hash!==h)return;
 const p=todos.find(x=>'#u-'+x.uid===h);
 if(!p){app.innerHTML='<p>Perfil não encontrado neste navegador.</p>';return}
 const quem=f=>todos.filter(x=>x.uid!==p.uid&&f(x.uid)),seguidores=quem(u=>segue(u,p.uid)),seguindo=quem(u=>segue(p.uid,u));
 const lista=(t,l)=>`<h2>${t} (${l.length})</h2>${l.map(x=>`<div class="amg"><a href="#u-${x.uid}">${mini(x)}${esc(x.nick)}</a></div>`).join('')}`;
 app.innerHTML=`<section class="pf social"><div class="pf-capa">${p.capa?`<img src="${esc(p.capa)}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:${+(p.cx??50)}% ${+(p.cy??50)}%">`:''}</div>
<div class="pf-av mold-${esc(p.moldura||'')}">${p.foto?`<img src="${esc(p.foto)}" alt="Foto de ${esc(p.nick)}">`:''}</div><h1>${esc(p.nick)}</h1><p>${esc(p.frase||'')}</p><div class="row" style="justify-content:center">${botoes(p.uid)}</div></section>
<section class="pf-box social"><h2>Animes no perfil</h2>${grade((p.vitrine||[]).map(i=>SERIES.find(x=>x.id===i)).filter(Boolean))}</section>
<section class="pf-box social"><h2>Canais que segue</h2>${CANAIS.filter(c=>(p.canais||[]).includes(String(c.id))).map(c=>`<div class="amg"><a href="#canal-${c.id}">${esc(c.nome)}</a></div>`).join('')||'<p class="mut">Nenhum canal ainda.</p>'}</section>
<section class="pf-box social">${lista('Seguidores',seguidores)}${lista('Seguindo',seguindo)}</section>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pessoa]');if(!b)return;if(!logado())return;
 const u=b.dataset.pessoa;if(u===eu())return;let l=dados.seguidas();
 l=segue(eu(),u)?l.filter(x=>!(x.de===eu()&&x.para===u)):[...l,{de:eu(),para:u}];dados.guardar(l);render()});
const renderAntes=render;
render=()=>{const h=location.hash;if(!h.startsWith('#u-'))return renderAntes();
 fundoPagina(true);document.querySelectorAll('nav a').forEach(a=>a.removeAttribute('aria-current'));telaSocial(h)};
new MutationObserver(()=>{noPerfil();noInicio();naSerie()}).observe(app,{childList:true});
addEventListener('load',()=>{dados.perfis().then(l=>{cache=l;return sincronizar()}).then(()=>{if(['','#','#inicio'].includes(location.hash))render()});noPerfil();naSerie();if(/^#u-/.test(location.hash))render()});
})();
