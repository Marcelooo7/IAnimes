// Comentários no estilo Instagram: foto, nick, texto, curtida e resposta.
const euId=()=>conta?conta.email:'';
const meuNick=()=>perfil.nicks?.[euId()]||euId().split('@')[0].replace(/\s+/g,'_').toLowerCase()||'usuario';
const tempo=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?'agora':m<60?m+' min':m<1440?Math.floor(m/60)+' h':Math.floor(m/1440)+' d'};
const totalComs=id=>(com[id]||[]).reduce((n,c)=>n+1+(c.r||[]).length,0);
const umComentario=(c,cam)=>{const nick=c.n||'usuario',curtiu=(c.likes||[]).includes(euId()),qtd=(c.likes||[]).length;
const foto=c.e&&c.e===euId()&&perfil.foto?`<img src="${perfil.foto}" alt="">`:esc(nick[0].toUpperCase());
return `<div class="cm"><span class="cm-av${c.e&&c.e===euId()?' mold-'+(perfil.moldura||''):''}">${foto}</span><div class="cm-corpo"><p><b>${c.e&&window.nomeLink?nomeLink(c.e,esc(nick)):esc(nick)}</b> ${esc(c.x)}</p>
<div class="cm-acoes"><span>${tempo(c.t)}</span>${qtd?`<span>${qtd} ${qtd===1?'curtida':'curtidas'}</span>`:''}<button type="button" data-cr="${cam}">Responder</button>${c.id?`<button type="button" data-den="c:${c.id}">Denunciar</button>`:''}</div></div>
<button type="button" class="cm-like" data-cl="${cam}" aria-pressed="${curtiu}" aria-label="Curtir comentário">${curtiu?'♥':'♡'}</button></div>`};
const comentariosDe=id=>(com[id]||[]).map((c,i)=>umComentario(c,i)+((c.r||[]).length?`<div class="cm-resps">${c.r.map((r,j)=>umComentario(r,i+'.'+j)).join('')}</div>`:'')).join('')||'<p class="mut">Seja o primeiro a comentar.</p>';
const listaComs=id=>`<div class="cl" data-s="${id}">${comentariosDe(id)}</div>`;
const novoComentario=texto=>({x:texto,t:Date.now(),n:meuNick(),e:euId()});
function atualizarComs(cl){
const id=cl.dataset.s;cl.innerHTML=comentariosDe(id);
const n=cl.closest('.shot')?.querySelector('.lado [data-a=com] small');if(n)n.textContent=nComs(SERIES.find(s=>s.id===id)||{id,coms:0});
}
document.addEventListener('click',e=>{
const b=e.target.closest('[data-cl],[data-cr]');if(!b||!logado())return;
const cl=b.closest('.cl'),[i,j]=(b.dataset.cl??b.dataset.cr).split('.'),pai=com[cl.dataset.s][i],c=j===undefined?pai:pai.r[j];
if(b.dataset.cl!==undefined){const l=c.likes||[];c.likes=l.includes(euId())?l.filter(x=>x!==euId()):[...l,euId()];gravar('com',com);avisar(c.likes.includes(euId())?'✓ Você curtiu':'Curtida removida');return atualizarComs(cl)}
cl.querySelector('.cm-resp')?.remove();
b.closest('.cm').insertAdjacentHTML('afterend',`<form class="cm-resp row" data-i="${i}"><input required maxlength="300" aria-label="Sua resposta"><button class="main">Responder</button></form>`);
const campo=cl.querySelector('.cm-resp input');campo.value='@'+(c.n||'usuario')+' ';campo.focus();
});
document.addEventListener('submit',e=>{
const f=e.target.closest('.cm-resp');if(!f)return;e.preventDefault();if(!logado())return;
const cl=f.closest('.cl'),texto=f.querySelector('input').value.trim();if(!texto)return;
const pai=com[cl.dataset.s][f.dataset.i];(pai.r=pai.r||[]).push(novoComentario(texto));gravar('com',com);atualizarComs(cl);
});
// Clicar no nome IAnimes volta para o início
const irInicio=e=>{if(!e.target.closest('[data-inicio]'))return;location.hash='#inicio';scrollTo(0,0)};
document.addEventListener('click',irInicio);
document.addEventListener('keydown',e=>{if(e.key==='Enter')irInicio(e)});
