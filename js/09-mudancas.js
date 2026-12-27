// ===== Mudanças: sino, postagem, canal próprio, episódios, manhwa, compartilhar =====
const SITE='https://marcelooo7.github.io/IAnimes/'; // endereço público do site, usado nos links de compartilhar
const ytId=u=>u.trim().match(/^https:\/\/(?:youtu\.be\/|(?:www\.|m\.)?youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})(?:[?&#].*)?$/)?.[1];
const ehDono=()=>conta?.tipo==='criador';
const meuCanalId=()=>ehDono()?Object.entries(ler('donos')).find(([,e])=>e===conta.email)?.[0]:undefined;
// Vídeo do YouTube só carrega quando a pessoa toca
const player=(id,rotulo)=>`<button type="button" class="yt" data-yt="${id}" style="background-image:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)">▶ ${rotulo}</button>`;
addEventListener('click',e=>{const b=e.target.closest('button.yt[data-yt]');if(b)b.outerHTML=`<iframe class="yt" src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1" title="Vídeo do YouTube" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p><a href="https://www.youtube.com/watch?v=${b.dataset.yt}" target="_blank" rel="noopener"><u>O vídeo não abriu? Assista no YouTube</u></a></p>`});
function blocoEps(s){return `<h2>Trailer</h2>${s.trailer?player(s.trailer,'Assistir ao trailer'):'<p class="mut">Esta série ainda não tem trailer.</p>'}<h2>Episódios</h2>${s.eps.map((e,i)=>`<a class="ep" style="display:block" href="#ep-${s.id}-${i}">▶ ${e.n||i+1}. ${e.nome}</a>`).join('')||'<p class="mut">Ainda não há episódios.</p>'}`}
// Curtir e salvar mudam só o botão, sem redesenhar a página (o vídeo não para)
function alternarCurtida(k,b){curt[k]?delete curt[k]:curt[k]=Date.now();gravar('curt',curt);b.setAttribute('aria-pressed',!!curt[k]);b.lastChild.textContent=curt[k]?'Curtido':'Curtir'}
function alternarSalvo(id,b){favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];gravar('favs',favs);b.setAttribute('aria-pressed',favs.includes(id));b.lastChild.textContent=favs.includes(id)?'Remover dos salvos':'Salvar'}
function comentar(form,k){form.onsubmit=e=>{e.preventDefault();const i=form.querySelector('input');if(!logado()||!i.value.trim())return;(com[k]=com[k]||[]).unshift(novoComentario(i.value.trim()));gravar('com',com);i.value='';atualizarComs(app.querySelector('.cl'));avisar('✓ Comentário enviado')}}
function telaEp(s,i){const ep=s.eps[i],k=s.id+'-ep'+(ep.n||i+1);hist[s.id]=Date.now();gravar('hist',hist);
app.innerHTML=`<p><a href="#serie-${s.id}"><u>← ${s.titulo}</u></a></p><h1>${ep.n||i+1}. ${ep.nome}</h1>${ep.yt?player(ep.yt,'Assistir ao episódio'):`<video src="${ep.video}" controls playsinline preload="none"></video>`}
<div class="row"><button id="el" aria-pressed="${!!curt[k]}">♥ <span>${curt[k]?'Curtido':'Curtir'}</span></button><button id="es2" aria-pressed="${favs.includes(s.id)}">🔖 <span>${favs.includes(s.id)?'Remover dos salvos':'Salvar'}</span></button>${s.eps[i+1]?`<a class="btn main" href="#ep-${s.id}-${i+1}">Próximo episódio</a>`:''}</div><h2>Comentários do episódio</h2><form class="row"><input maxlength="300" required placeholder="Escreva um comentário" aria-label="Comentário"><button class="main">Comentar</button></form>${listaComs(k)}`;
el_('el').onclick=e=>alternarCurtida(k,e.currentTarget);el_('es2').onclick=e=>alternarSalvo(s.id,e.currentTarget);comentar(app.querySelector('form'),k)}
function telaManhwa(){const l=Object.values(ler('manhwa'));
app.innerHTML=`<h1>Manhwa</h1><p class="mut">Vídeos de manhwa do YouTube. Só publique o que você tem direito de divulgar.</p>${ehDono()&&meuCanalId()!==undefined?'<form class="row"><input id="mt" required maxlength="80" placeholder="Título" aria-label="Título"><input id="mu" required placeholder="Link do YouTube" aria-label="Link do YouTube"><button class="main">Adicionar</button></form>':''}<div class="canais">${l.map(v=>`<div class="ep">${player(v.yt,'Assistir')}<b>${esc(v.titulo)}</b></div>`).join('')||'<p class="mut">Ainda não há vídeos.</p>'}</div>`;
const f=app.querySelector('form');if(f)f.onsubmit=e=>{e.preventDefault();const yt=ytId(el_('mu').value);if(!yt)return avisar('Link do YouTube inválido');const m=ler('manhwa');m[yt]={yt,titulo:el_('mt').value.trim()};gravar('manhwa',m);telaManhwa()}}
function compartilhar(id){const url=(location.protocol.startsWith('http')?location.href.split('#')[0]:SITE)+'#v-'+id;const copiar=()=>navigator.clipboard.writeText(url).then(()=>avisar('✓ Link copiado')).catch(()=>avisar('Link: '+url));navigator.share?navigator.share({title:'IAnimes',url}).catch(()=>{}):copiar()}
const feedBase=telaFeed;
telaFeed=alvo=>{feedBase();app.querySelectorAll('.shot').forEach(el=>{const b=document.createElement('button');b.innerHTML='↗<small>Enviar</small>';b.setAttribute('aria-label','Compartilhar');b.onclick=()=>compartilhar(el.dataset.id);el.querySelector('.lado').append(b)});
const a=alvo&&app.querySelector(`.shot[data-id="${CSS.escape(alvo)}"]`);if(a){const f=app.querySelector('.feed');f.prepend(a);f.scrollTop=0}};
// Só o dono posta, e somente nas séries do próprio canal
const postarBase=telaPostar;
telaPostar=()=>{
if(!ehDono()){app.innerHTML=`<h1>Vire criador de conteúdo</h1><p>${conta?'Você está em uma conta de usuário. Para postar vídeos, torne-se um criador de conteúdo.':'Para postar vídeos, entre ou crie uma conta de criador de conteúdo.'}</p><button class="main" id="ent">${conta?'Quero ser criador':'Entrar como criador'}</button> <a class="btn" href="#inicio">Agora não</a>`;el_('ent').onclick=()=>{if(conta){conta=null;gravar('sessao',{});pintarLogin()}abrirLogin('criador')};return}
const id=meuCanalId();
if(id===undefined){const d=ler('donos');app.innerHTML=`<h1>Vincular seu canal</h1><p class="mut">Cada conta fica ligada a um único canal. No site no ar, a posse precisa ser confirmada pelo servidor.</p><div class="row"><select id="vc" aria-label="Canal">${CANAIS.filter(c=>!d[c.id]).map(c=>`<option value="${c.id}">${c.nome}</option>`).join('')}</select><button class="main" id="vb">Este canal é meu</button></div>`;el_('vb').onclick=()=>{const m=ler('donos');m[el_('vc').value]=conta.email;gravar('donos',m);telaPostar()};return}
postarBase();app.querySelectorAll('#ps option,#es option').forEach(o=>{const s=SERIES.find(x=>x.id===o.value);if(!s||String(canalDe(s).id)!==id)o.remove()})};
// Ranking: semana de segunda 00:00 a domingo 23:59 e curtidas dos últimos 10 minutos
function extraRanking(){const h=new Date(),fim=new Date(h.getFullYear(),h.getMonth(),h.getDate()+(7-h.getDay())%7);
const l=Object.entries(curt).filter(([,t])=>Date.now()-t<6e5).sort((a,b)=>b[1]-a[1]);
app.querySelector('h1').insertAdjacentHTML('afterend',`<p><b>A semana fecha domingo, ${fim.toLocaleDateString('pt-BR')}, às 23:59.</b></p><h2>Curtidos nos últimos 10 minutos</h2>${l.map(([k,t])=>{const s=SERIES.find(x=>x.id===k.split('-')[0]);return s?`<p><a href="#serie-${s.id}"><u>${s.titulo}${k.includes('-ep')?', episódio '+k.split('-ep')[1]:''}</u></a> <span class="mut">há ${tempo(t)}</span></p>`:''}).join('')||'<p class="mut">Nenhuma curtida nos últimos 10 minutos.</p>'}`)}
const renderBase=render;
render=()=>{const h=location.hash.slice(1),m=h.match(/^ep-(\w+)-(\d+)$/),s=m&&SERIES.find(x=>x.id===m[1]);
if(h==='manhwa'||h.startsWith('v-')||s?.eps[m[2]]){document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));h==='manhwa'?telaManhwa():h.startsWith('v-')?telaFeed(h.slice(2)):telaEp(s,+m[2])}
else{renderBase();if(h==='ranking')extraRanking()}
if(document.getElementById('topo'))contar()};
// Sino e botão Postar sempre visíveis
document.body.insertAdjacentHTML('beforeend','<div id="topo"><a class="btn main" id="bpost" href="#postar">＋ Postar</a><button type="button" id="sino" aria-label="Novidades dos seus canais">🔔<small></small></button></div><dialog id="dsino"></dialog>');
const contar=()=>{const v=ler('vistos'),n=SERIES.filter(s=>insc[canalDe(s).id]).flatMap(s=>s.eps.filter(e=>e.t&&!v[chaveEp(s,e)])).length;document.querySelector('#sino small').textContent=n||'';
const q=el_('abre-login'),t=conta?.tipo;q.textContent=!conta?'Entrar':t==='criador'?'🎬 Criador':'👤 Usuário';q.classList.toggle('main',t==='criador');q.setAttribute('aria-label',conta?'Conta atual: '+(t==='criador'?'criador':'usuário')+'. Abrir minha conta':'Entrar na conta')};
el_('sino').onclick=()=>{el_('dsino').innerHTML=(novidades()||'<h3>🔔 Novidades dos seus canais</h3><p>Nenhuma novidade. Inscreva-se em um canal.</p>')+'<button type="button">Fechar</button>';el_('dsino').showModal()};
el_('dsino').onclick=e=>{if(e.target.closest('a,button')||e.target===el_('dsino'))el_('dsino').close()};
addEventListener('hashchange',contar);addEventListener('click',()=>setTimeout(contar));
render();contar();
