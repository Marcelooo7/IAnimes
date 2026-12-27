// ===== Feed aberto a qualquer conta logada; episódios continuam só para criadores =====
const enviados=ler('feedyt').l||[];
const DECLARO='Tenho o direito de publicar este vídeo e ele é um conteúdo de anime feito com IA.';
const caixa='<label style="display:block;margin:8px 0"><input type="checkbox" id="decl" style="flex:none;min-width:0"> '+DECLARO+'</label>';
const aviso_=(t,x,extra='')=>el_('aviso').innerHTML=`<div class="aviso"><h3>${t}</h3><p>${x}</p>${extra}</div>`;
const telaCriador=telaPostar;
// Lê a duração pelo player oficial do YouTube (o servidor também precisará conferir)
function duracaoYT(id){return new Promise(ok=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:-999px;width:200px;height:200px';d.innerHTML='<div></div>';document.body.append(d);let p,n=0,t;const fim=v=>{clearInterval(t);p?.destroy?.();d.remove();ok(v)};
const criar=()=>{p=new YT.Player(d.firstChild,{videoId:id,events:{onError:()=>fim(0)}})};
if(window.YT?.Player)criar();else{const sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';document.head.append(sc);window.onYouTubeIframeAPIReady=criar}
t=setInterval(()=>{const v=p?.getDuration?.()||0;if(v||++n>40)fim(v)},200)})}
function publicarEpisodio(){telaCriador();app.querySelector('.destino [data-d=canal]')?.click();app.querySelector('.destino')?.previousElementSibling?.remove();app.querySelector('.destino')?.remove()}
telaPostar=()=>{
if(!conta){app.innerHTML='<h1>Postar no Feed</h1><p>Entre na sua conta para postar.</p><button class="main" id="ent">Entrar</button>';el_('ent').onclick=()=>abrirLogin();return}
const chave='u:'+conta.email,recentes=()=>(posts[chave]||[]).filter(t=>Date.now()-t<DIA),livres=Math.max(0,2-recentes().length);
app.innerHTML=`<div class="pub"><h1>Postar no Feed</h1><p class="mut">${livres?'Você pode postar '+livres+(livres===1?' vez':' vezes')+' nas próximas 24 horas.':'Você já usou as 2 postagens das últimas 24 horas.'}</p>
<h3>1. Cole o link do YouTube</h3><input id="ul" type="url" placeholder="https://youtube.com/shorts/..." aria-label="Link do YouTube" style="width:100%"><p class="mut">Short ou vídeo de até 60 segundos, público ou não listado. Conteúdo +18 é proibido.</p>
<h3>2. Confirme e poste</h3><label class="decl"><input type="checkbox" id="decl"><span>${DECLARO}</span></label><button class="main" id="ub">Postar no Feed</button><div id="aviso" role="status"></div>
<p class="mut criar">${ehDono()?'É um episódio? <button id="qc">Publicar no canal</button>':'Quer ter um canal e publicar episódios? <button id="qc">Quero ser criador</button>'}</p></div>`;
el_('qc').onclick=()=>{if(ehDono())return publicarEpisodio();conta=null;gravar('sessao',{});pintarLogin();abrirLogin('criador')};
el_('ub').onclick=async()=>{
const bloqueado=()=>{if(recentes().length<2)return false;const m=Math.ceil((Math.min(...recentes())+DIA-Date.now())/6e4);aviso_('Limite atingido',`Tente de novo em ${Math.floor(m/60)} h e ${m%60} min.`);return true};
if(bloqueado())return;const yt=ytId(el_('ul').value);
if(!yt)return aviso_('Link inválido','Cole o link de um Short ou vídeo do YouTube.');
if(!el_('decl').checked)return aviso_('Falta a declaração','Marque a declaração antes de postar.');
const bt=el_('ub'),autor=conta.nome||'Usuário',criador=ehDono();bt.disabled=true;aviso_('Conferindo o vídeo','Aguarde um instante.');
const dur=await duracaoYT(yt);if(!bt.isConnected)return;bt.disabled=false;
const publicar=()=>{if(bloqueado())return;enviados.unshift({id:'u'+Date.now(),yt,autor,criador});gravar('feedyt',{l:enviados});posts[chave]=[...recentes(),Date.now()];gravar('posts',posts);bt.disabled=true;aviso_('Postado no Feed','','<a class="btn" href="#feed">Ver no Feed</a>')};
if(!dur){aviso_('Não deu para conferir a duração','Se o vídeo tem até 60 segundos, confirme para postar. Ele precisa ser público e permitir incorporação. Você pode postar 2 vezes a cada 24 horas.','<button class="main" id="conf">Confirmo, tem até 60 s</button>');el_('conf').onclick=publicar;return}
if(dur>60+1)return aviso_('Vídeo muito longo','O Feed aceita até 60 segundos.');
if(recentes().length)return publicar();
aviso_('Antes da primeira postagem do dia','Você pode postar 2 vezes a cada 24 horas. Confira o link antes de confirmar.','<button class="main" id="conf">Entendi, postar</button>');el_('conf').onclick=publicar};
};
const feedSeries=telaFeed;
telaFeed=alvo=>{feedSeries(alvo);const feed=app.querySelector('.feed'),link=app.querySelector('a[href="#postar"]');if(link)link.textContent='Postar no Feed';
const denunciar=(shot,id)=>{const b=document.createElement('button'),feito=()=>{b.innerHTML='⚑<small>Enviada</small>';b.disabled=true};b.innerHTML='⚑<small>Denunciar</small>';if(ler('denuncias')[id])feito();b.onclick=()=>{const d=ler('denuncias');d[id]=Date.now();gravar('denuncias',d);feito();avisar('Denúncia registrada')};shot.querySelector('.lado').append(b)};
feed.querySelectorAll('.shot').forEach(el=>{if(el.querySelector('video'))el.querySelector('.info').insertAdjacentHTML('afterbegin','<small>🎬 Criador</small>');denunciar(el,el.dataset.id)});
const io=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target.querySelector('.tela');if(t){const id=e.target.dataset.yt;t.innerHTML=e.isIntersecting?`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&playsinline=1" title="Vídeo do YouTube" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>`:player(id,'Assistir');return}const v=e.target.querySelector('video');if(v)e.isIntersecting?v.play().catch(()=>{}):v.pause()}),{threshold:.5});
// Link compartilhado (#v-yt_ID): o vídeo vai no próprio endereço e abre primeiro para qualquer pessoa
const lista=[...enviados],yt=alvo?.match(/^yt_([\w-]{11})$/)?.[1];
if(yt){const i=lista.findIndex(p=>p.yt===yt);lista.unshift(i<0?{id:'yt_'+yt,yt,autor:'Vídeo compartilhado'}:lista.splice(i,1)[0])}
lista.reverse().forEach(p=>{const el=document.createElement('div');el.className='shot doyt';el.dataset.id=p.id;el.dataset.yt=p.yt;
el.innerHTML=`<div class="tela">${player(p.yt,'Assistir')}</div><div class="lado"><button data-u="like">♥<small>${curt[p.id]?1:0}</small></button><button data-u="com">💬<small>Comentar</small></button></div><div class="info"><small>${p.criador?'🎬 Criador':'👤 Usuário'}</small><h3>${esc(p.autor)}</h3></div><div class="painel" hidden><button data-u="com">Fechar</button>${listaComs(p.id)}<form class="row"><input required maxlength="300" placeholder="Escreva um comentário" aria-label="Comentário"><button class="main">Comentar</button></form></div>`;
el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const t=b.dataset.u;if(t==='com'){const q=el.querySelector('.painel');q.hidden=!q.hidden}else{curt[p.id]?delete curt[p.id]:curt[p.id]=Date.now();gravar('curt',curt);b.setAttribute('aria-pressed',!!curt[p.id]);b.querySelector('small').textContent=curt[p.id]?1:0}});
el.querySelector('form').onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');if(!logado()||!i.value.trim())return;(com[p.id]=com[p.id]||[]).unshift(novoComentario(i.value.trim()));gravar('com',com);i.value='';atualizarComs(el.querySelector('.cl'))};
const env=document.createElement('button');env.innerHTML='↗<small>Enviar</small>';env.setAttribute('aria-label','Compartilhar');env.onclick=()=>compartilhar('yt_'+p.yt);el.querySelector('.lado').append(env);
denunciar(el,p.id);feed.prepend(el);io.observe(el)});
feed.scrollTop=0;
};
if(location.hash==='#feed'||location.hash==='#postar'||location.hash.startsWith('#v-'))render();

// ===== Botão de tela cheia no Feed =====
(() => {
  const sair = () => {
    document.body.classList.remove('cheia');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  const colocarBotoes = () => {
    if (!document.querySelector('.feed')) return;
    document.querySelectorAll('.feed .shot .lado').forEach(lado => {
      if (lado.querySelector('.bt-cheia')) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bt-cheia';
      b.innerHTML = '⛶<small>Tela cheia</small>';
      b.onclick = () => {
        if (document.body.classList.contains('cheia')) return sair();
        document.body.classList.add('cheia');
        document.documentElement.requestFullscreen?.().catch(() => {});
      };
      lado.append(b);
    });
  };

  new MutationObserver(colocarBotoes).observe(document.body, { childList: true, subtree: true });
  colocarBotoes();
  addEventListener('hashchange', sair);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) document.body.classList.remove('cheia');
  });
})();
