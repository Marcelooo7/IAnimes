// Baú dourado: começa no canto inferior direito, pula no lugar, pode ser arrastado e abre ao tocar
(()=>{
const b=document.getElementById('bau'),d=document.getElementById('dbau');
let pos=null,pego=null,arrastou=false,oculto=false,volta=0;
const xb=document.getElementById('xbau');
// O X acompanha o canto de cima do baú
const xis=()=>{xb.hidden=b.hidden;if(b.hidden)return;const c=b.getBoundingClientRect();xb.style.left=Math.max(0,c.left-12)+'px';xb.style.top=Math.max(0,c.top-16)+'px'};
try{pos=JSON.parse(localStorage.getItem('bau'))}catch(e){}
// A posição é a distância até o canto inferior direito, sempre limitada à tela
const por=()=>{if(pos&&!b.hidden){const l=(v,m)=>Math.max(0,Math.min(m,v));
 b.style.right=l(pos.r,innerWidth-b.offsetWidth)+'px';b.style.bottom=l(pos.b,innerHeight-b.offsetHeight)+'px'}xis()};
const mostrar=()=>{b.hidden=oculto||!['','#','#inicio'].includes(location.hash);por()};
// Escondido, ele volta ao trocar de página ou depois de 1 minuto
const voltar=()=>{clearTimeout(volta);oculto=false;mostrar()};
xb.onclick=()=>{oculto=true;mostrar();volta=setTimeout(voltar,60000)};
addEventListener('hashchange',voltar);addEventListener('resize',por);mostrar();
b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);const c=b.getBoundingClientRect();
 pego={x:e.clientX,y:e.clientY,r:document.documentElement.clientWidth-c.right,b:innerHeight-c.bottom};arrastou=false};
b.onpointermove=e=>{if(!pego)return;const dx=e.clientX-pego.x,dy=e.clientY-pego.y;if(Math.hypot(dx,dy)>8)arrastou=true;
 if(arrastou){pos={r:pego.r-dx,b:pego.b-dy};por()}};
b.onpointerup=b.onpointercancel=()=>{pego=null;if(arrastou){pos={r:parseFloat(b.style.right),b:parseFloat(b.style.bottom)};try{localStorage.setItem('bau',JSON.stringify(pos))}catch(e){}}};
b.oncontextmenu=e=>e.preventDefault();
b.onclick=e=>{if(arrastou&&e.detail){arrastou=false;return}
 lista();d.showModal();d.scrollTop=0};
const cx=document.getElementById('cbau');let io=null;
// Curtidas de quem você segue, das mais recentes para as mais antigas
const eu=()=>conta?ler('uids')[euId()]:'';
const itens=()=>SERIES.map(s=>({s,q:curtidoPor(s.id)})).filter(v=>v.q.length).map(v=>({...v,t:Math.max(...v.q.map(p=>p.quando?.[v.s.id]||0))})).sort((a,c)=>c.t-a.t);
const nomes=q=>`Curtido por ${q.map(p=>`<a href="#u-${p.uid}">${esc(p.nick)}</a>`).join(', ')}`;
const midia=s=>s.gif?`<img src="${esc(s.gif)}" alt="Trecho de ${esc(s.titulo)}">`:s.previa?`<video src="${esc(s.previa)}" muted loop playsinline preload="metadata"></video>`:`<span class="sem">Sem GIF ou prévia ainda</span>`;
const quadro=(s,classe)=>`<div class="${classe}" style="background:${fundo(s).replace(/"/g,"'")}">${midia(s)}</div>`;
const tocar=alvos=>{io?.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector('video');if(v)e.isIntersecting?v.play().catch(()=>{}):v.pause()}),{root:d.classList.contains('cheio')?cx:d,threshold:.6});alvos.forEach(a=>io.observe(a))};
function lista(){
 d.classList.remove('cheio');const l=itens();
 cx.innerHTML=l.map(({s,q})=>`<article class="bau-item"><button type="button" data-abrir="${s.id}" aria-label="Expandir ${esc(s.titulo)}">${quadro(s,'bau-mini')}</button><b>${esc(s.titulo)}</b><div class="mut">${nomes(q)}</div><a class="btn" href="#serie-${s.id}">Ir para o anime</a></article>`).join('')||`<p class="mut">${conta&&ler('mostrar')[eu()]?'Ainda não há nada aqui. Siga pessoas que mostram o que curtem.':'Marque a opção no seu perfil para ver as curtidas.'}</p>${conta&&ler('mostrar')[eu()]?'':'<a class="btn main" href="#perfil">Ir para o meu perfil</a>'}`;
 tocar(cx.querySelectorAll('.bau-item'))}
function expandir(id){
 d.classList.add('cheio');
 cx.innerHTML=itens().map(({s,q})=>`<section class="bau-shot" data-id="${s.id}">${quadro(s,'bau-midia')}<div class="bau-info"><h3>${esc(s.titulo)}</h3><p>${nomes(q)}</p><a class="btn main" href="#serie-${s.id}">Ir para o anime</a></div></section>`).join('');
 cx.querySelector(`[data-id="${id}"]`)?.scrollIntoView();tocar(cx.querySelectorAll('.bau-shot'))}
cx.onclick=e=>{const b=e.target.closest('[data-abrir]');if(b)expandir(b.dataset.abrir)};
d.addEventListener('close',()=>{io?.disconnect();cx.innerHTML='';d.classList.remove('cheio')});
document.getElementById('fbau').onclick=()=>d.classList.contains('cheio')?lista():d.close();
d.onclick=e=>{if(e.target===d||e.target.closest('a'))d.close()};
})();
