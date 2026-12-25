(()=>{
const feed0=telaPostar;
telaPostar=()=>{
feed0();const linha=app.querySelector('.row'),aviso=el_('aviso');if(!aviso)return;
app.querySelector('h1').textContent='Postar vídeo';
linha.insertAdjacentHTML('beforebegin','<p><b>Onde postar?</b></p><div class="destino"><button type="button" data-d="feed">Feed (até 30 s)</button><button type="button" data-d="canal">Canal (episódio)</button></div>');
aviso.insertAdjacentHTML('beforebegin',`<section class="pf-box" id="fcanal" hidden><details><summary><b>Como postar um episódio pelo YouTube</b></summary><ol><li>No YouTube, toque em Criar e envie o vídeo para o seu canal.</li><li>Em Visibilidade, escolha <b>Público</b> ou <b>Não listado</b>. Vídeo privado não toca no IAnimes.</li><li>No YouTube Studio, abra os detalhes do vídeo, toque em “Mostrar mais” e deixe <b>Permitir incorporação</b> marcado.</li><li>Não use restrição de idade: o vídeo não tocaria aqui. Conteúdo +18 é proibido.</li><li>Copie o link do vídeo (Compartilhar, depois Copiar link).</li><li>Aqui, escolha a série, preencha número e título, cole o link e toque em “Postar no canal”.</li><li>Abra a série e dê play para conferir.</li></ol><p class="mut">Se você apagar o vídeo ou torná-lo privado no YouTube, o episódio para de funcionar no IAnimes.</p></details><label>Série<select id="es">${SERIES.map(s=>`<option value="${s.id}">${s.titulo} (${canalDe(s).nome})</option>`).join('')}</select></label><label>Número do episódio<input id="en" type="number" min="1" max="9999"></label><label>Título<input id="et" maxlength="80"></label><label>Link do vídeo no YouTube<input id="ev" type="url" placeholder="https://youtu.be/..."></label><button type="button" class="main" id="eb">Postar no canal</button></section>`);
const mostrar=(t,x,extra='')=>aviso.innerHTML=`<div class="aviso"><h3>${t}</h3><p>${x}</p>${extra}</div>`;
const escolher=d=>{app.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));linha.style.display=d==='feed'?'':'none';el_('fcanal').hidden=d!=='canal';aviso.innerHTML=''};
app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>escolher(b.dataset.d));escolher('feed');
el_('eb').onclick=async()=>{
const s=SERIES.find(x=>x.id===el_('es').value),n=Math.floor(+el_('en').value),titulo=el_('et').value.trim(),yt=el_('ev').value.trim().match(/^https:\/\/(?:youtu\.be\/|(?:www\.|m\.)?youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})(?:[?&#].*)?$/)?.[1];
if(!(n>0&&n<10000)||!titulo||!yt)return mostrar('Faltam dados','Preencha o número, o título e um link válido do YouTube.');
if(s.eps.some(e=>e.n===n))return mostrar('Episódio repetido','Essa série já tem o episódio '+n+'.');
if(REAL)return REAL.episodio(yt,s,n,titulo,mostrar);
s.eps.push({n,nome:esc(titulo),yt,t:Date.now()});s.eps.sort((a,b)=>a.n-b.n);el_('ev').value='';
mostrar('Postado no canal','O episódio '+n+' está na série (até recarregar a página).',`<a class="btn" href="#serie-${s.id}">Ver episódio</a>`);
};
};
if(location.hash==='#postar')render();
})();

