(()=>{
const feed0=telaPostar;
telaPostar=()=>{
feed0();const linha=app.querySelector('.row'),aviso=el_('aviso');if(!aviso)return;
app.querySelector('h1').textContent='Postar vídeo';
linha.insertAdjacentHTML('beforebegin','<p><b>Onde postar?</b></p><div class="destino"><button type="button" data-d="feed">Feed (até 30 s)</button><button type="button" data-d="canal">Canal (episódio)</button></div>');
aviso.insertAdjacentHTML('beforebegin',`<section class="pf-box" id="fcanal" hidden><label>Série<select id="es">${SERIES.map(s=>`<option value="${s.id}">${s.titulo} (${canalDe(s).nome})</option>`).join('')}</select></label><label>Número do episódio<input id="en" type="number" min="1" max="9999"></label><label>Título<input id="et" maxlength="80"></label><label>Vídeo (até 500 MB)<input id="ev" type="file" accept="video/*"></label><button type="button" class="main" id="eb">Postar no canal</button></section>`);
const mostrar=(t,x,extra='')=>aviso.innerHTML=`<div class="aviso"><h3>${t}</h3><p>${x}</p>${extra}</div>`;
const escolher=d=>{app.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));linha.style.display=d==='feed'?'':'none';el_('fcanal').hidden=d!=='canal';aviso.innerHTML=''};
app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>escolher(b.dataset.d));escolher('feed');
el_('eb').onclick=()=>{
const s=SERIES.find(x=>x.id===el_('es').value),n=Math.floor(+el_('en').value),titulo=el_('et').value.trim(),f=el_('ev').files[0];
if(!(n>0&&n<10000)||!titulo||!f)return mostrar('Faltam dados','Preencha o número, o título e escolha o vídeo.');
if(!f.type.startsWith('video/'))return mostrar('Arquivo inválido','Escolha um arquivo de vídeo.');
if(f.size>500e6)return mostrar('Arquivo grande','O limite é 500 MB.');
if(s.eps.some(e=>e.n===n))return mostrar('Episódio repetido','Essa série já tem o episódio '+n+'.');
if(REAL)return REAL.episodio(f,s,n,titulo,mostrar);
s.eps.push({n,nome:esc(titulo),video:URL.createObjectURL(f)});s.eps.sort((a,b)=>a.n-b.n);el_('ev').value='';
mostrar('Postado no canal','O episódio '+n+' está na série (até recarregar a página).',`<a class="btn" href="#serie-${s.id}">Ver episódio</a>`);
};
};
if(location.hash==='#postar')render();
})();
