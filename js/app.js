// Catálogo: troque os exemplos pelas séries reais. Em cada série, gif:'endereço do GIF' aparece na prévia do canal. Cada episódio é {nome:'...', video:'endereço do vídeo'}
const GENEROS=['Ação','Fantasia','Romance','Comédia','Terror','Aventura'];
const SERIES=Array.from({length:24},(_,i)=>({id:'e'+i,titulo:'Série de exemplo '+(i+1),genero:GENEROS[i%6],sinopse:'Espaço para a sinopse da série.',eps:[],likes:[42,31,58,23,17,36][i%6]+i,coms:[9,14,6,11,4,8][i%6]+i%5}));
let REAL=null;
const ler=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}};let gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const curt=ler('curt'),com=ler('com'),semana=t=>Date.now()-t<6048e5;
const esc=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
// GIFs são grandes demais para o localStorage: ficam no IndexedDB do navegador
const bancoGif=(modo,acao)=>new Promise((ok,falha)=>{const p=indexedDB.open('ianimes',1);p.onupgradeneeded=()=>p.result.createObjectStore('gifs');p.onerror=falha;
p.onsuccess=()=>{const t=p.result.transaction('gifs',modo),r=acao(t.objectStore('gifs'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=falha}});
const gravar0=gravar;
gravar=(k,v)=>{if(k!=='perfil')return gravar0(k,v);const c={...v};
for(const n of ['foto','pagina'])if(c[n]?.startsWith('data:image/gif')){const dado=c[n];c[n]='idb';bancoGif('readwrite',s=>s.put(dado,n)).catch(()=>avisar('Não deu para guardar o GIF: ele vale só até recarregar a página.'))}
gravar0(k,c)};
const perfil=ler('perfil'),insc=ler('insc');
addEventListener('load',()=>{
for(const n of ['foto','pagina'])if(perfil[n]==='idb')bancoGif('readonly',s=>s.get(n)).then(d=>{if(perfil[n]!=='idb')return;if(d)perfil[n]=d;else delete perfil[n];if(location.hash!=='#feed')render()}).catch(()=>{});
});
// Aparência: modo claro/escuro e cores escolhidas pela pessoa (salvas neste navegador)
const tema=ler('tema'),raizT=document.documentElement;
const PRONTOS=[['Aurora','#c084fc','#160f2e'],['Sakura','#e8467c','#fff0f5'],['Neon','#39ff88','#050807'],['Oceano','#38bdf8','#06182c'],['Pôr do sol','#ff7a45','#2a1118'],['Menta','#0f9d7a','#effaf5']];
const luz=h=>{const [a,b,c]=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*a+.7152*b+.0722*c};
function aplicarTema(){
const st=raizT.style;['--ac','--on','--bg','--card','--tx','--mut','color-scheme'].forEach(k=>st.removeProperty(k));
tema.modo?raizT.dataset.theme=tema.modo:delete raizT.dataset.theme;
if(tema.ac){st.setProperty('--ac',tema.ac);st.setProperty('--on',luz(tema.ac)>.18?'#000':'#fff')}
if(tema.bg){const l=luz(tema.bg),claro=l>.18,tx=claro?'#000':'#fff',base=l<.02||l>.85?tx:claro?'#fff':'#000';
st.setProperty('--bg',tema.bg);st.setProperty('--tx',tx);st.setProperty('--card',`color-mix(in srgb,${tema.bg} 90%,${base})`);st.setProperty('--mut',`color-mix(in srgb,${tx} 82%,${tema.bg})`);st.setProperty('color-scheme',claro?'light':'dark')}
}
const hex=v=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=getComputedStyle(raizT).getPropertyValue(v).trim();return c.fillStyle};
function marcarTema(){
document.querySelectorAll('[data-modo]').forEach(b=>b.setAttribute('aria-pressed',!tema.bg&&b.dataset.modo===(tema.modo||'')));
document.querySelectorAll('[data-pronto]').forEach(b=>{const t=PRONTOS[b.dataset.pronto];b.setAttribute('aria-pressed',tema.ac===t[1]&&tema.bg===t[2])});
document.getElementById('cor-ac').value=hex('--ac');document.getElementById('cor-bg').value=tema.bg||hex('--bg');
}
const mudarTema=m=>{Object.assign(tema,m);aplicarTema();gravar('tema',tema);marcarTema()};
document.getElementById('prontos').innerHTML=PRONTOS.map((t,i)=>`<button data-pronto="${i}"><i style="background:linear-gradient(135deg,${t[2]} 50%,${t[1]} 50%)"></i>${t[0]}</button>`).join('');
document.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>mudarTema({modo:b.dataset.modo,bg:''}));
document.querySelectorAll('[data-pronto]').forEach(b=>b.onclick=()=>{const t=PRONTOS[b.dataset.pronto];mudarTema({ac:t[1],bg:t[2]})});
document.getElementById('cor-ac').oninput=e=>mudarTema({ac:e.target.value});
document.getElementById('cor-bg').oninput=e=>mudarTema({bg:e.target.value});
document.getElementById('abre-tema').onclick=()=>{marcarTema();document.getElementById('dtema').showModal()};
document.getElementById('tema-ok').onclick=()=>document.getElementById('dtema').close();
document.getElementById('tema-zero').onclick=()=>mudarTema({modo:'',ac:'',bg:''});
aplicarTema();
// Login (protótipo): contas separadas de usuário e criador, salvas neste navegador; a senha é guardada só como hash
const contas=ler('contas');
let conta=ler('sessao').email?ler('sessao'):null,tipoLogin='usuario';
const el_=id=>document.getElementById(id);
const hexa=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
const cifrar=async(senha,sal)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveBits']);return hexa(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(sal),iterations:100000},k,256))};
function pintarLogin(){
el_('abre-login').textContent=conta?'Minha conta':'Entrar';
el_('tlogin').textContent=conta?'Minha conta':'Entrar';
el_('lfora').hidden=!!conta;el_('ldentro').hidden=!conta;
el_('lquem').textContent=conta?`${conta.email} (${conta.tipo==='criador'?'criador':'usuário'})`:'';
document.querySelectorAll('[data-tipo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tipo===tipoLogin));
}
let redefinindo=false;
function modoSenha(novo){
redefinindo=novo;
el_('lconf').hidden=!novo;el_('lsenha2').required=novo;el_('lsenha').value=el_('lsenha2').value='';el_('lerro').textContent='';
el_('lsenha').parentNode.firstChild.textContent=novo?'Nova senha':'Senha';
el_('lok').textContent=novo?'Salvar nova senha':'Entrar';
el_('lcriar').hidden=novo;document.querySelector('.rapido').hidden=novo;
el_('lesqueci').textContent=novo?'Voltar ao login':'Esqueci minha senha';
}
function abrirLogin(tipo){modoSenha(false);if(tipo)tipoLogin=tipo;el_('lerro').textContent='';pintarLogin();if(!el_('dlogin').open)el_('dlogin').showModal()}
function logado(){if(conta)return true;abrirLogin('usuario');el_('lerro').textContent='Entre ou crie uma conta para continuar.';return false}
function entrarComo(nova){conta=nova;gravar('sessao',nova||{});pintarLogin();el_('dlogin').close();if(location.hash!=='#feed')render()}
document.querySelectorAll('[data-tipo]').forEach(b=>b.onclick=()=>{tipoLogin=b.dataset.tipo;el_('lerro').textContent='';pintarLogin()});
// Acesso rápido (simulado). Para ser real, cada serviço exige registro do site como aplicativo e um servidor
document.querySelectorAll('[data-rede]').forEach(b=>b.onclick=()=>entrarComo({email:'Demonstração via '+b.dataset.rede,tipo:tipoLogin}));
el_('abre-login').onclick=()=>abrirLogin();
el_('lesqueci').onclick=()=>modoSenha(!redefinindo);
el_('lfechar').onclick=()=>el_('dlogin').close();
el_('lsair').onclick=()=>entrarComo(null);
el_('flogin').onsubmit=async e=>{e.preventDefault();
const email=el_('lemail').value.trim().toLowerCase(),senha=el_('lsenha').value,chave=tipoLogin+':'+email,criar=!redefinindo&&e.submitter&&e.submitter.value==='criar',erro=t=>el_('lerro').textContent=t;
if(!window.crypto||!crypto.subtle)return erro('O login precisa que o site seja aberto em um endereço seguro (https).');
if(redefinindo){
if(!contas[chave])return erro('Conta não encontrada. Confira o e-mail e o tipo de conta.');
if(senha!==el_('lsenha2').value)return erro('As senhas não são iguais.');
const sal=hexa(crypto.getRandomValues(new Uint8Array(16)));contas[chave]={sal,hash:await cifrar(senha,sal)};gravar('contas',contas);modoSenha(false);return erro('Senha alterada. Entre com a nova senha.')}
if(criar&&contas[chave])return erro('Essa conta já existe. Toque em Entrar.');
if(!criar&&!contas[chave])return erro('Conta não encontrada. Confira o tipo de conta ou crie uma.');
if(criar){const sal=hexa(crypto.getRandomValues(new Uint8Array(16)));contas[chave]={sal,hash:await cifrar(senha,sal)};gravar('contas',contas)}
else if(await cifrar(senha,contas[chave].sal)!==contas[chave].hash)return erro('Senha incorreta.');
el_('lsenha').value='';entrarComo({email,tipo:tipoLogin});
};
pintarLogin();
aplicarTema();
// Canais de exemplo: nome, descrição, ferramentas de IA e dia de lançamento
const CANAIS=[...'ABCDEFGHIJKLM'].map((l,i)=>({id:i,nome:'Canal de exemplo '+l,ia:['Ferramentas de imagem, voz e trilha','Ferramentas de imagem e animação','Ferramentas de vídeo e dublagem'][i%3],dia:['sextas','sábados','domingos'][i%3],gen:SERIES[i].genero,subs:[1200,860,640,410,95,40,320,280,210,160,130,75,55][i],novo:i>2,views:[9800,7400,5200,2100,600,250,1800,1500,1200,900,750,450,320][i],eps:[24,20,16,8,12,5,10,9,7,6,11,4,3][i],animes:4,desc:'Espaço para a descrição do canal.'}));
const canalDe=s=>CANAIS[SERIES.indexOf(s)%CANAIS.length];
let cBusca='',cGen='';
// Prévia do anime mais curtido do canal (aparece com o mouse na aba Canais)
const previa=c=>{const s=SERIES.filter(x=>canalDe(x)===c).sort((a,b)=>nLikes(b)-nLikes(a))[0];return s?`<span class="prev"><button type="button" class="fecha" aria-label="Fechar prévia">✕</button>${s.gif?`<img class="mini-gif" src="${s.gif}" alt="Trecho de ${s.titulo}" loading="lazy">`:`<span class="mini-gif" style="background-image:${fundo(s).replace(/"/g,'')}">Espaço para o GIF</span>`}<span><small class="mut">Mais curtido do canal</small><br><b>${s.titulo}</b><br><small class="mut">${s.genero}, ${nLikes(s)} curtidas</small></span></span>`:''};
const cCard=c=>`<a class="ep cc" href="#canal-${c.id}"><span class="av" style="background:hsl(${190+c.id*70} 60% 40%)">${c.nome.slice(-1)}</span><span><b>${c.nome}</b><br><span class="mut">${c.gen}, ${c.subs+(insc[c.id]?1:0)} inscritos</span></span>${previa(c)}</a>`;
// Card grande do destaque na aba Início (copia = repetição usada só para a volta contínua)
const cDest=(c,copia)=>`<a href="#canal-${c.id}"${copia?' aria-hidden="true" tabindex="-1"':''}><div class="cover" style="background-image:linear-gradient(160deg,hsl(${c.id*67+170} 60% 45%),hsl(${c.id*67+240} 55% 18%))">${c.nome}</div><div class="mut">${c.gen}, ${c.subs+(insc[c.id]?1:0)} inscritos</div></a>`;
const cBloco=(t,l)=>l.length?`<h2>${t}</h2><div class="canais">${l.map(cCard).join('')}</div>`:'';
const alta=c=>SERIES.filter(s=>canalDe(s)===c).reduce((n,s)=>n+nLikes(s)+nComs(s),0);
let fGen=[],fCanal='',fOrdem='likes',fNome='';
function telaFiltro(){
const ordens={likes:['Curtidas',nLikes,'curtidas','curtida'],coms:['Comentadas',nComs,'comentários','comentário']};
app.innerHTML=`<h1>Filtrar séries</h1><input id="fn" class="busca" type="search" placeholder="Buscar por série ou canal" aria-label="Buscar por série ou canal">
<div class="faixa" role="group" aria-label="Gênero">${['',...GENEROS].map(g=>`<button class="chip" data-g="${g}">${g||'Todos'} <small></small></button>`).join('')}</div>
<div class="opcoes"><div class="ordem" role="group" aria-label="Ordenar por">${Object.entries(ordens).map(([k,v])=>`<button data-o="${k}">${v[0]}</button>`).join('')}</div>
<select id="fc" aria-label="Canal"><option value="">Todos os canais</option>${CANAIS.map(c=>`<option value="${c.id}">${c.nome}</option>`).join('')}</select></div>
<div id="ativos" class="row"></div><p class="mut" id="qt" role="status" tabindex="-1"></p><div id="res"></div>`;
const $=id=>document.getElementById(id),busca=$('fn'),canal=$('fc');
const mostrar=()=>{
const q=fNome.trim().toLowerCase();
const base=SERIES.filter(s=>(fCanal===''||canalDe(s).id==fCanal)&&(s.titulo.toLowerCase().includes(q)||canalDe(s).nome.toLowerCase().includes(q)));
const [,valor,varios,um]=ordens[fOrdem];
const l=base.filter(s=>!fGen.length||fGen.includes(s.genero)).sort((a,b)=>valor(b)-valor(a));
app.querySelectorAll('[data-g]').forEach(b=>{const g=b.dataset.g;b.setAttribute('aria-pressed',g?fGen.includes(g):!fGen.length);b.querySelector('small').textContent=g?base.filter(s=>s.genero===g).length:base.length});
app.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===fOrdem));
const ativos=[...fGen.map(g=>['g',g,g]),...(fCanal===''?[]:[['c','',CANAIS[fCanal].nome]]),...(q?[['n','',`Busca: ${fNome.trim()}`]]:[])];
$('ativos').innerHTML=ativos.map(([t,v,r])=>`<button class="ativo" data-t="${t}" data-v="${v}" aria-label="Remover filtro ${esc(r)}">${esc(r)} ✕</button>`).join('')+(ativos.length>1?'<button id="lp">Limpar tudo</button>':'');
$('ativos').hidden=!ativos.length;
$('qt').textContent=l.length+(l.length===1?' série encontrada':' séries encontradas');
$('res').innerHTML=l.length?`<div class="grid">${l.map(s=>{const n=valor(s);return `<a href="#serie-${s.id}"><div class="cover" style="background-image:${fundo(s).replace(/"/g,'')}"><span class="selo">${n.toLocaleString('pt-BR')} ${n===1?um:varios}</span>${s.titulo}</div><div class="mut">${s.genero}, ${canalDe(s).nome}</div></a>`}).join('')}</div>`:'<p class="mut">Nenhuma série com esses filtros. Remova um deles.</p>';
};
busca.value=fNome;canal.value=fCanal;
busca.oninput=()=>{fNome=busca.value;mostrar()};
canal.onchange=()=>{fCanal=canal.value;mostrar()};
app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;fGen=!g?[]:fGen.includes(g)?fGen.filter(x=>x!==g):[...fGen,g];mostrar()});
app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{fOrdem=b.dataset.o;mostrar()});
$('ativos').onclick=e=>{const b=e.target.closest('button');if(!b)return;
if(b.id==='lp'){fGen=[];fCanal=fNome=''}else if(b.dataset.t==='g')fGen=fGen.filter(x=>x!==b.dataset.v);else if(b.dataset.t==='c')fCanal='';else fNome='';
busca.value=fNome;canal.value=fCanal;mostrar();$('qt').focus()};
mostrar();
}
const vistas=new Set();
const soma=(c,f)=>SERIES.filter(s=>canalDe(s)===c).reduce((n,s)=>n+f(s),0);
const nViews=c=>c.views+soma(c,s=>vistas.has(s.id)?1:0);
// Destaque de criadores novos (0 a 100): curtidas e comentários por visualização, produção e bônus de baixa visibilidade
function emDestaque(){
const l=CANAIS.filter(c=>c.novo),max=f=>Math.max(...l.map(c=>f(c)))||1;
const txL=c=>soma(c,nLikes)/nViews(c),txC=c=>soma(c,nComs)/nViews(c),eps=c=>c.eps,an=c=>c.animes;
const nota=c=>25*txL(c)/max(txL)+25*txC(c)/max(txC)+15*eps(c)/max(eps)+10*an(c)/max(an)+25*(1-nViews(c)/(max(nViews)*1.1));
return l.sort((a,b)=>nota(b)-nota(a));
}
function telaCanais(){
app.innerHTML=`<h1>Canais</h1><p class="mut">Canais e números de exemplo.</p><div class="row"><input id="cq" type="search" placeholder="Buscar canal" aria-label="Buscar canal"><select id="cg" aria-label="Gênero"><option value="">Todos os gêneros</option>${GENEROS.map(g=>`<option>${g}</option>`).join('')}</select></div><div id="cl"></div>`;
const cl=document.getElementById('cl');
const mostrar=()=>{
if(cBusca||cGen){const l=CANAIS.filter(c=>(!cGen||c.gen===cGen)&&c.nome.toLowerCase().includes(cBusca.toLowerCase()));cl.innerHTML=cBloco('Resultados',l)||'<p class="mut">Nenhum canal encontrado. Tente outro nome ou gênero.</p>';return}
cl.innerHTML=(cBloco('Meus inscritos',CANAIS.filter(c=>insc[c.id]))||'<h2>Meus inscritos</h2><p class="mut">Os canais em que você se inscrever aparecem aqui.</p>')+cBloco('Em alta na semana',[...CANAIS].sort((a,b)=>alta(b)-alta(a)).slice(0,3))+cBloco('Novos criadores',emDestaque())+'<h2>Todos os canais</h2><div class="canais" id="todos"></div><div id="fim" style="height:1px"></div>';
const todos=document.getElementById('todos');let n=0;
const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;todos.insertAdjacentHTML('beforeend',CANAIS.slice(n,n+=4).map(cCard).join(''));io.disconnect();if(n<CANAIS.length)io.observe(document.getElementById('fim'))});
io.observe(document.getElementById('fim'));
};
cq.value=cBusca;cg.value=cGen;cq.oninput=()=>{cBusca=cq.value;mostrar()};cg.onchange=()=>{cGen=cg.value;mostrar()};mostrar();
}
const nLikes=s=>REAL?REAL.n(s.id,'likes'):s.likes+(semana(curt[s.id]||0)?1:0),nComs=s=>REAL?REAL.n(s.id,'coms'):s.coms+(com[s.id]||[]).flatMap(c=>[c,...(c.r||[])]).filter(c=>semana(c.t)).length;
const ranking=(titulo,valor,unidade)=>`<section><h2>${titulo}</h2><ol>${[...SERIES].sort((a,b)=>valor(b)-valor(a)).slice(0,5).map((s,i)=>`<li><a href="#serie-${s.id}"><span class="pos">${i+1}º</span><span class="mini-capa" style="background-image:${fundo(s).replace(/"/g,'')}"></span><span><b>${s.titulo}</b><small class="mut">${valor(s).toLocaleString('pt-BR')} ${unidade}</small></span></a></li>`).join('')}</ol></section>`;
const app=document.getElementById('app');
// Apoio ao IAnimes: cole aqui o SEU link do Mercado Pago. Cada criador cadastra o próprio link em "Meu canal".
const LINK_IANIMES='';
let aAlvo={};
let aFreq='uma';
function marcar(){
dapoio.querySelectorAll('[data-freq]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.freq===aFreq));
const url=aAlvo.links?.[aFreq];apagar.hidden=!url;if(url)apagar.href=url;
ainfo.textContent=url?'O valor e os dados do cartão são preenchidos na página segura do Mercado Pago, que abre em outra aba.':aAlvo.site?'O apoio ao IAnimes ainda não foi ativado.':'Este criador ainda não ativou essa forma de apoio.';
ataxa.textContent=aAlvo.site?'O valor vai para o IAnimes e ajuda a manter o site.':'Lançamento: por tempo limitado, o IAnimes cobra 0%. O valor vai direto para o criador, descontadas as taxas do Mercado Pago. Depois, a plataforma poderá cobrar 10%, com aviso prévio.';
}
function abrirApoio(c){if(!c.site&&!logado())return;aAlvo=c;aFreq='uma';tapoio.textContent='Apoiar '+(c.site?'o IAnimes':c.nome);dapoio.querySelector('.tipos').hidden=!!c.site;marcar();dapoio.showModal()}
dapoio.querySelectorAll('[data-freq]').forEach(b=>b.onclick=()=>{aFreq=b.dataset.freq;marcar()});
afechar.onclick=()=>dapoio.close();
const apoiaSite=document.getElementById('apoia-site');
const apoiarSite=()=>abrirApoio({site:true,links:{uma:LINK_IANIMES}});
apoiaSite.querySelector('button').onclick=apoiarSite;
app.addEventListener('click',e=>{if(e.target.closest('.apoia-ian'))apoiarSite()});
const verApoia=()=>apoiaSite.hidden=!['','#','#inicio'].includes(location.hash);addEventListener('hashchange',verApoia);verApoia();
// O X fecha a prévia; os GIFs voltam a aparecer depois de 5 segundos
let pausaPrevia;
app.addEventListener('click',e=>{if(!e.target.closest('.fecha'))return;e.preventDefault();e.stopPropagation();app.classList.add('pausa');clearTimeout(pausaPrevia);pausaPrevia=setTimeout(()=>app.classList.remove('pausa'),5000)});
let favs=[],busca='',genero='';
try{favs=JSON.parse(localStorage.getItem('favs'))||[]}catch(e){}
const fundo=s=>s.capa?`url('${s.capa}')`:`linear-gradient(160deg,hsl(${SERIES.indexOf(s)*67+170} 60% 45%),hsl(${SERIES.indexOf(s)*67+240} 55% 18%))`;
const card=s=>`<a href="#serie-${s.id}"><div class="cover" style="background-image:${fundo(s).replace(/"/g,'')}">${s.titulo}</div><div class="mut">${s.genero}</div></a>`;
const rail=(t,l)=>l.length?`<h2>${t}</h2><div class="rail">${l.map(card).join('')}</div>`:'';
const grid=(l,v)=>l.length?`<div class="grid">${l.map(card).join('')}</div>`:`<p class="mut">${v}</p>`;
let vez=0,giro,tAviso,persAberto=false;
const MOLDURAS={'':'Nenhuma',neon:'Neon',fogo:'Fogo',arco:'Arco-íris',sakura:'Sakura',chamas:'Chamas ✨',petalas:'Pétalas ✨',galaxia:'Galáxia ✨',raios:'Raios ✨',gato:'Gatinho ✨'};
// Confirmação rápida de que a ação deu certo
function avisar(msg){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.dataset.f=/curt/i.test(msg)?'curtir':/nscri/i.test(msg)?'inscrever':/oment/.test(msg)?'comentar':'salvar';t.classList.add('on');clearTimeout(tAviso);tAviso=setTimeout(()=>t.classList.remove('on'),msg.length>40?6000:2000)}
const DIAS=['domingos','segundas','terças','quartas','quintas','sextas','sábados'];
let agDia=null,agTodos=false;
function desenharAgenda(){
const hoje=new Date(),tem=d=>CANAIS.some(c=>c.dia===DIAS[d]);
if(agDia===null)agDia=[0,1,2,3,4,5,6].find(i=>tem((hoje.getDay()+i)%7))||0;
const data=i=>new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate()+i);
const l=CANAIS.filter(c=>c.dia===DIAS[data(agDia).getDay()]).sort((a,b)=>(insc[b.id]?1:0)-(insc[a.id]?1:0));
const el=document.getElementById('agenda');
el.innerHTML=`<div class="semana">${[0,1,2,3,4,5,6].map(i=>`<button data-d="${i}" aria-pressed="${i===agDia}"><small>${i?data(i).toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''):'Hoje'}</small><b>${data(i).getDate()}</b><i class="${tem(data(i).getDay())?'sim':''}"></i></button>`).join('')}</div>
<div class="canais">${l.slice(0,agTodos?l.length:3).map(c=>`<a class="estreia" href="#canal-${c.id}" style="background:linear-gradient(135deg,hsl(${190+c.id*70} 60% 38%),hsl(${265+c.id*70} 55% 20%))">${insc[c.id]?'<small>Você é inscrito</small>':''}<b>${c.nome}</b><span>${c.gen}, episódio novo</span></a>`).join('')||'<p class="mut">Nenhuma estreia neste dia. Os dias com ponto têm novidades.</p>'}</div>${l.length>3&&!agTodos?'<div class="row"><button id="vt">Ver todos</button></div>':''}`;
el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{agDia=+b.dataset.d;agTodos=false;desenharAgenda()});
const vt=document.getElementById('vt');if(vt)vt.onclick=()=>{agTodos=true;desenharAgenda()};
}
// Novos criadores passa (10 animes); mais curtidos e mais visualizados ficam parados (5)
function desenharVitrine(){
const novos=emDestaque().flatMap(c=>SERIES.filter(s=>canalDe(s)===c)).slice(0,10).map(card).join('');
document.getElementById('vitrine').innerHTML=`<h2>Novos criadores</h2><div class="rail passa">${novos}${novos}</div>
${rail('Mais curtidos',[...SERIES].sort((a,b)=>nLikes(b)-nLikes(a)).slice(0,5))}${rail('Mais visualizados',[...SERIES].sort((a,b)=>nViews(canalDe(b))-nViews(canalDe(a))).slice(0,5))}`;
girar();
}
function girar(){
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
app.querySelectorAll('.passa').forEach(el=>{
let pos=0,parado=false,antes=performance.now();
el.onpointerenter=el.onpointerdown=el.onfocusin=()=>parado=true;
el.onpointerleave=el.onpointercancel=el.ontouchend=el.onfocusout=()=>parado=false;
const quadro=agora=>{if(!el.isConnected)return;const dt=Math.min(agora-antes,50);antes=agora;
const meio=el.children[el.children.length/2].offsetLeft-el.children[0].offsetLeft;
if(parado)pos=el.scrollLeft;else{pos+=dt*.03;if(pos>=meio)pos-=meio;el.scrollLeft=pos}
requestAnimationFrame(quadro)};
requestAnimationFrame(quadro);
});
}
function destaques(){
const l=emDestaque().slice(0,10),parado=matchMedia('(prefers-reduced-motion:reduce)').matches;
return l.map(c=>cDest(c)).join('')+(parado?'':l.map(c=>cDest(c,true)).join(''));
}
// Lista dos últimos episódios; os não abertos levam o selo "Novo" nos canais em que a pessoa está inscrita
const chaveEp=(s,e)=>s.id+'-'+e.n;
function avisoNovos(){
const vistos=ler('vistos'),l=SERIES.filter(s=>insc[canalDe(s).id]).flatMap(s=>s.eps.filter(e=>e.t).map(e=>({s,e}))).sort((a,b)=>b.e.t-a.e.t);
return l.length?`<div class="aviso" role="status"><h3>🔔 Novidades dos seus canais</h3>${l.slice(0,5).map(({s,e})=>`<p><a href="#serie-${s.id}"><u>${canalDe(s).nome}: episódio ${e.n} de ${s.titulo}</u></a>${vistos[chaveEp(s,e)]?' <span class="mut">(já aberto)</span>':' <b>Novo</b>'}</p>`).join('')}</div>`:'';
}
addEventListener('hashchange',()=>{const s=SERIES.find(x=>location.hash==='#serie-'+x.id);if(!s)return;const v=ler('vistos');s.eps.forEach(e=>v[chaveEp(s,e)]=1);gravar('vistos',v)});
function telaInicio(){
const alt=[...SERIES].sort((a,b)=>nLikes(b)+nComs(b)-nLikes(a)-nComs(a)),top=alt.slice(0,3),d=top[vez%top.length];
const gostos=SERIES.filter(s=>curt[s.id]||favs.includes(s.id)).map(s=>s.genero);
app.innerHTML=`${avisoNovos()}<section class="hero" style="background:linear-gradient(0deg,var(--card) 20%,transparent 85%),${fundo(d)}"><b>Em alta nesta semana</b><h1>${d.titulo}</h1><p>${d.sinopse}<br><span class="mut">${d.genero}, no ${canalDe(d).nome}</span></p><div class="row"><a class="btn main" href="#serie-${d.id}">Assistir</a><a class="btn" href="#canal-${canalDe(d).id}">Ver o canal</a><button class="btn" id="sorte">Me surpreenda</button></div><div><button type="button" class="seta" data-p="-1" aria-label="Destaque anterior">‹</button>${top.map((s,i)=>`<button class="ponto" data-i="${i}" aria-label="Destaque ${i+1}" aria-pressed="${s===d}"></button>`).join('')}<button type="button" class="seta" data-p="1" aria-label="Próximo destaque">›</button></div></section>
<h2>Criadores novos em destaque</h2><p class="mut">Ordem por engajamento, produção e menor visibilidade.</p><div class="rail passa">${destaques()}</div>
<div id="vitrine"></div>${gostos.length?rail('Porque você curtiu ou salvou',[...SERIES].sort((a,b)=>gostos.includes(b.genero)-gostos.includes(a.genero)).slice(0,12)):''}
<h2>Agenda de estreias</h2><div id="agenda"></div>`;
desenharAgenda();
desenharVitrine();
const ir=i=>{
vez=(i+top.length)%top.length;const s=top[vez],[ver,canal]=hero.querySelectorAll('.row a');
hero.style.background=`linear-gradient(0deg,var(--card) 20%,transparent 85%),${fundo(s)}`;
hero.querySelector('h1').innerHTML=s.titulo;
hero.querySelector('p').innerHTML=`${s.sinopse}<br><span class="mut">${s.genero}, no ${canalDe(s).nome}</span>`;
ver.href='#serie-'+s.id;canal.href='#canal-'+canalDe(s).id;
hero.querySelectorAll('.ponto').forEach((x,k)=>x.setAttribute('aria-pressed',k===vez));
};
const girar=()=>{clearInterval(giro);
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
giro=setInterval(()=>{if(!hero.isConnected)return clearInterval(giro);
const parado=document.hidden||(matchMedia('(hover:hover)').matches&&hero.matches(':hover'))||hero.querySelector(':focus-visible');
if(!parado)ir(vez+1)},3000)};
const passar=p=>{ir(vez+p);girar()};
app.querySelectorAll('.ponto').forEach(x=>x.onclick=()=>{ir(+x.dataset.i);girar()});
app.querySelectorAll('.seta').forEach(x=>x.onclick=()=>passar(+x.dataset.p));
const hero=app.querySelector('.hero');let x0=null;hero.style.touchAction='pan-y';
hero.onpointerdown=e=>{x0=e.target.closest('a,button')?null:e.clientX};
hero.onpointerup=e=>{if(x0!==null&&e.button===0){const dx=e.clientX-x0;if(Math.abs(dx)>50)passar(dx<0?1:-1);else if(Math.abs(dx)<10)location.hash='serie-'+top[vez%top.length].id}x0=null};
hero.style.cursor='pointer';
girar();
sorte.onclick=()=>location.hash='serie-'+SERIES[Math.floor(Math.random()*SERIES.length)].id;
}
// Feed: só prévias de até 30 s. Em cada série, previa:'endereço do vídeo'
const LIMITE=30;
// Postagem no Feed (simulada): 2 a cada 24 h por criador, com aviso antes da primeira e depois do limite
const posts=ler('posts'),DIA=864e5;
function telaPostar(){
if(!conta||conta.tipo!=='criador'){app.innerHTML='<h1>Postar no Feed</h1><p class="mut">Para postar, entre com uma conta de criador.</p><button class="main" id="ec">Entrar como criador</button>';document.getElementById('ec').onclick=()=>abrirLogin('criador');return}
app.innerHTML=`<h1>Postar no Feed</h1><p class="mut">Protótipo: o vídeo vale só até a página ser recarregada. Conteúdo pornográfico (+18) é proibido.</p><div class="row"><select id="ps" aria-label="Série">${SERIES.map(s=>`<option value="${s.id}">${s.titulo} (${canalDe(s).nome})</option>`).join('')}</select><input id="pv" type="file" accept="video/*" aria-label="Vídeo de até 30 segundos"><button class="main" id="pb">Postar</button></div><div id="aviso" role="status"></div>`;
const av=document.getElementById('aviso'),mostrar=(titulo,texto,extra='')=>av.innerHTML=`<div class="aviso"><h3>${titulo}</h3><p>${texto}</p>${extra}</div>`;
ps.onchange=pv.onchange=()=>av.innerHTML='';
pb.onclick=()=>{
const s=SERIES.find(x=>x.id===ps.value),c=canalDe(s).id;
const recentes=()=>(posts[c]||[]).filter(t=>Date.now()-t<DIA);
const bloqueado=()=>{if(recentes().length<2)return false;const m=Math.ceil((Math.min(...recentes())+DIA-Date.now())/6e4);mostrar('Limite atingido',`Você já fez 2 postagens nas últimas 24 horas. Tente de novo em ${Math.floor(m/60)} h e ${m%60} min.`);return true};
if(!REAL&&bloqueado())return;
const f=pv.files[0];if(!f)return mostrar('Falta o vídeo','Escolha um vídeo de até 30 segundos.');
const u=URL.createObjectURL(f),v=document.createElement('video');
v.onerror=()=>mostrar('Vídeo não reconhecido','Escolha outro arquivo de vídeo.');
v.onloadedmetadata=()=>{
if(v.duration>LIMITE+.5)return mostrar('Vídeo muito longo',`Ele tem ${Math.ceil(v.duration)} segundos. O Feed aceita até 30.`);
const publicar=async()=>{if(!await liberado(f,mostrar))return;if(REAL)return REAL.enviar(f,s,mostrar);if(bloqueado())return;s.previa=u;posts[c]=[...recentes(),Date.now()];gravar('posts',posts);mostrar('Postado no Feed',recentes().length<2?'Você ainda pode postar 1 vez nas próximas 24 horas.':'Você usou as 2 postagens destas 24 horas.','<a class="btn" href="#feed">Ver no Feed</a>')};
if(recentes().length)return publicar();
mostrar('Antes da primeira postagem do dia','Você pode postar no Feed até 2 vezes a cada 24 horas, com vídeos de até 30 segundos. Confira o vídeo antes de confirmar.','<button class="main" id="conf">Entendi, postar</button> <button id="canc">Cancelar</button>');
document.getElementById('conf').onclick=publicar;document.getElementById('canc').onclick=()=>av.innerHTML='';
};
v.src=u;
};
}
function telaFeed(){
const gosta=SERIES.filter(s=>curt[s.id]||favs.includes(s.id)).map(s=>s.genero),peso=s=>(gosta.includes(s.genero)?1000:0)+nLikes(s)+nComs(s)+500*(window.curtidoPor?.(s.id).length||0);
const l=[...SERIES].sort((a,b)=>peso(b)-peso(a));
app.innerHTML=`<div class="row"><a class="btn" href="#postar">Sou criador: postar no Feed</a></div><div class="feed">${l.map(s=>`<div class="shot" data-id="${s.id}" style="background:${fundo(s)}">
${s.previa?`<video src="${s.previa}" playsinline loop muted preload="metadata"></video>`:'<p class="vazio">Aqui toca a prévia de até 30 segundos</p>'}
<div class="lado">${s.vid?`<button data-den="v:${s.vid}" aria-label="Denunciar vídeo">⚑</button>`:''}<button data-a="like" aria-pressed="${!!curt[s.id]}">♥<small>${nLikes(s)}</small></button><button data-a="com">💬<small>${nComs(s)}</small></button><button data-a="fav" aria-pressed="${favs.includes(s.id)}">🔖<small>Salvar</small></button>${s.previa?'<button data-a="som">🔊<small>Som</small></button>':''}</div>
<div class="info"><h3>${s.titulo}</h3><p>${s.genero}, no <a href="#canal-${canalDe(s).id}"><u>${canalDe(s).nome}</u></a></p><a class="btn main" href="#serie-${s.id}">Assistir à série</a></div>
<div class="painel" hidden><button data-a="com">Fechar</button>${listaComs(s.id)}<form class="row"><input required maxlength="300" placeholder="Escreva um comentário" aria-label="Comentário"><button class="main">Comentar</button></form></div></div>`).join('')}</div>`;
app.querySelectorAll('.shot').forEach(el=>{
const s=SERIES.find(x=>x.id===el.dataset.id),v=el.querySelector('video');
if(v)v.onloadedmetadata=()=>{if(v.duration>LIMITE+.5)el.remove()};
el.querySelectorAll('[data-a]').forEach(bt=>bt.onclick=()=>{const t=bt.dataset.a;
if(t==='com'){const p=el.querySelector('.painel');p.hidden=!p.hidden}
else if(t==='som')v.muted=!v.muted;
else if(t==='like'){curt[s.id]?delete curt[s.id]:curt[s.id]=Date.now();gravar('curt',curt);bt.setAttribute('aria-pressed',!!curt[s.id]);bt.querySelector('small').textContent=nLikes(s);avisar(curt[s.id]?'✓ Você curtiu':'Curtida removida')}
else{favs=favs.includes(s.id)?favs.filter(x=>x!==s.id):[...favs,s.id];gravar('favs',favs);bt.setAttribute('aria-pressed',favs.includes(s.id));avisar(favs.includes(s.id)?'✓ Série salva':'Removida dos salvos')}});
el.querySelector('form').onsubmit=e=>{e.preventDefault();if(!logado())return;const i=e.target.querySelector('input');if(!i.value.trim())return;(com[s.id]=com[s.id]||[]).unshift(novoComentario(i.value.trim()));gravar('com',com);i.value='';atualizarComs(el.querySelector('.cl'));avisar('✓ Comentário enviado')};
});
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector('video');if(v)e.isIntersecting?v.play().catch(()=>{}):v.pause()}),{threshold:.7});
app.querySelectorAll('.shot').forEach(el=>io.observe(el));
}
// Atividade no Perfil: últimos comentários e histórico, com opção de apagar
const hist=ler('hist');
let verCom=false,verHist=false;
const quando=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function atividade(){
const el=document.getElementById('atv');
const r=document.getElementById('rec');if(r&&el.contains(r))el.after(r);
const coms=SERIES.flatMap(s=>(com[s.id]||[]).map((c,i)=>({s,i,c}))).filter(x=>!REAL||x.c.uid===REAL.uid()).sort((a,b)=>b.c.t-a.c.t);
const vistos=SERIES.filter(s=>hist[s.id]).sort((a,b)=>hist[b.id]-hist[a.id]);
const bloco=(tipo,titulo,itens,todos,vazio)=>`<section class="pf-box"><h2>${titulo}</h2>${itens.slice(0,todos?itens.length:5).join('')||`<p class="mut">${vazio}</p>`}<div class="row">${itens.length>5?`<button data-mais="${tipo}">${todos?'Ver menos':'Ver todos'}</button>`:''}${itens.length?`<button data-limpar="${tipo}">Apagar tudo</button>`:''}</div></section>`;
const fav=SERIES.filter(s=>favs.includes(s.id));
el.innerHTML=`<section class="pf-box"><h2>Animes favoritos</h2>${fav.length?`<div class="rail">${fav.map(s=>`<div class="fav">${card(s)}<button data-fav="${s.id}" aria-label="Remover ${s.titulo} dos favoritos">Remover</button></div>`).join('')}</div>`:'<p class="mut">Toque em “Salvar” numa série para ela aparecer aqui.</p>'}</section>`+bloco('com','Meus últimos comentários',coms.map(({s,i,c})=>`<div class="item"><a href="#serie-${s.id}"><b>${s.titulo}</b><br>${esc(c.x)}<br><small class="mut">${quando(c.t)}</small></a><button data-com="${s.id}" data-i="${i}" aria-label="Apagar comentário em ${s.titulo}">Apagar</button></div>`),verCom,'Seus comentários aparecem aqui.')
+bloco('hist','Histórico de animes',vistos.map(s=>`<div class="item"><a href="#serie-${s.id}"><b>${s.titulo}</b><br><small class="mut">${s.genero}, visto em ${quando(hist[s.id])}</small></a><button data-hist="${s.id}" aria-label="Apagar ${s.titulo} do histórico">Apagar</button></div>`),verHist,'Os animes que você abrir aparecem aqui.');
recomendar();posicionar();
el.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{favs=favs.filter(id=>id!==b.dataset.fav);gravar('favs',favs);atividade()});
el.querySelectorAll('[data-com]').forEach(b=>b.onclick=()=>{com[b.dataset.com].splice(+b.dataset.i,1);gravar('com',com);atividade()});
el.querySelectorAll('[data-hist]').forEach(b=>b.onclick=()=>{delete hist[b.dataset.hist];gravar('hist',hist);atividade()});
el.querySelectorAll('[data-mais]').forEach(b=>b.onclick=()=>{b.dataset.mais==='com'?verCom=!verCom:verHist=!verHist;atividade()});
// Apagar tudo pede um segundo toque para confirmar
el.querySelectorAll('[data-limpar]').forEach(b=>b.onclick=()=>{if(!b.dataset.certeza){b.dataset.certeza=1;b.textContent='Toque de novo para apagar tudo';return}
const [obj,chave]=b.dataset.limpar==='com'?[com,'com']:[hist,'hist'];Object.keys(obj).forEach(k=>delete obj[k]);gravar(chave,obj);atividade()});
}
// "Canais para você" pode ser arrastado: mouse, ou dedo pressionado
// Fica onde a pessoa soltar; a posição é guardada em proporção à tela
function fixar(r,x,y){
r.classList.add('solto');
x=Math.max(4,Math.min(x,document.documentElement.clientWidth-r.offsetWidth-4));
y=Math.max(4,Math.min(y,innerHeight-r.offsetHeight-4));
r.style.left=x+'px';r.style.top=y+'px';
}
function posicionar(){
const r=document.getElementById('rec'),p=ler('posRec');
if(r&&p.x!==undefined)fixar(r,p.x*innerWidth,p.y*innerHeight);
}
let arr=null,soltou=0;
const ativar=()=>{const q=arr.r.getBoundingClientRect();arr.ativo=true;arr.r.classList.add('arrastando');
fixar(arr.r,q.left,q.top);arr.dx=Math.min(arr.x-q.left,arr.r.offsetWidth-20);arr.dy=Math.min(arr.y-q.top,arr.r.offsetHeight-20);
getSelection().removeAllRanges();navigator.vibrate?.(30)};
const mover=(x,y)=>fixar(arr.r,x-arr.dx,y-arr.dy);
function largar(){
if(!arr)return;clearTimeout(arr.t);
if(arr.ativo){const r=arr.r;r.classList.remove('arrastando');soltou=Date.now();
gravar('posRec',{x:parseFloat(r.style.left)/innerWidth,y:parseFloat(r.style.top)/innerHeight})}
arr=null;
}
addEventListener('resize',posicionar);
// Prévia do canal: sempre acima do mouse ou do dedo (encolhe se faltar espaço)
let aberta=null,espera=null,toquePrevia=null;
const esconder=()=>{clearTimeout(espera);aberta?.classList.remove('ver');aberta=null};
function acima(p,x,y,folga){
if(aberta!==p){esconder();aberta=p;p.classList.add('ver')}
p.style.zoom=1;const h=p.offsetHeight,w=p.offsetWidth,z=Math.max(.4,Math.min(1,(y-folga-4)/h));
p.style.zoom=z;
p.style.left=Math.max(4,Math.min(x-w*z/2,document.documentElement.clientWidth-w*z-4))/z+'px';
p.style.top=Math.max(4,y-folga-h*z)/z+'px';
}
const nome=e=>e.target.closest?.('#rec .item a');
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const a=nome(e),p=a&&!arr?.ativo&&a.querySelector('.prev');p?acima(p,e.clientX,e.clientY,14):esconder()});
addEventListener('touchstart',e=>{const a=nome(e);if(!a)return;const t=e.touches[0];
toquePrevia={p:a.querySelector('.prev'),x:t.clientX,y:t.clientY};
espera=setTimeout(()=>{acima(toquePrevia.p,toquePrevia.x,toquePrevia.y,48);navigator.vibrate?.(30)},400)},{passive:true});
addEventListener('touchmove',e=>{if(!toquePrevia)return;const t=e.touches[0];
if(aberta){e.preventDefault();acima(aberta,t.clientX,t.clientY,48)}
else if(Math.hypot(t.clientX-toquePrevia.x,t.clientY-toquePrevia.y)>10){clearTimeout(espera);toquePrevia=null}},{passive:false});
const soltarPrevia=()=>{if(!toquePrevia)return;if(aberta)soltou=Date.now();toquePrevia=null;esconder()};
addEventListener('touchend',soltarPrevia);addEventListener('touchcancel',soltarPrevia);
addEventListener('scroll',()=>{if(!toquePrevia)esconder()},{passive:true});
addEventListener('hashchange',esconder);
addEventListener('click',e=>{if(e.target.id!=='devolver')return;const r=document.getElementById('rec');r.classList.remove('solto');r.removeAttribute('style');gravar('posRec',{})});
addEventListener('pointerdown',e=>{
const r=e.target.closest('#rec');if(!r||e.button||e.target.closest('button')||e.pointerType==='touch'&&e.target.closest('.item a'))return;
arr={r,x:e.clientX,y:e.clientY,toque:e.pointerType==='touch',ativo:false};
if(arr.toque)arr.t=setTimeout(ativar,400);
});
addEventListener('pointermove',e=>{
if(!arr||arr.toque)return;
if(!arr.ativo&&Math.hypot(e.clientX-arr.x,e.clientY-arr.y)>5)ativar();
if(arr.ativo)mover(e.clientX,e.clientY);
});
addEventListener('pointerup',largar);
addEventListener('pointercancel',()=>{if(arr&&!arr.toque)largar()});
addEventListener('touchmove',e=>{
if(!arr)return;const t=e.touches[0];
if(arr.ativo){e.preventDefault();mover(t.clientX,t.clientY)}
else if(Math.hypot(t.clientX-arr.x,t.clientY-arr.y)>10){clearTimeout(arr.t);arr=null}
},{passive:false});
addEventListener('touchend',largar);addEventListener('touchcancel',largar);
addEventListener('click',e=>{if(Date.now()-soltou<300&&e.target.closest('#rec')){e.preventDefault();e.stopPropagation()}},true);
addEventListener('contextmenu',e=>{if(e.target.closest('#rec'))e.preventDefault()});
addEventListener('dragstart',e=>{if(e.target.closest('#rec'))e.preventDefault()});
// Recomendação de canais: pontua pelo que a pessoa assiste, curte, salva e comenta; popularidade desempata.
const oculto=ler('oculto');
let desfazer=null;
function recomendados(){
const gen={},can={};
SERIES.forEach(s=>{const p=(favs.includes(s.id)?3:0)+(curt[s.id]?3:0)+((com[s.id]||[]).length?2:0)+(hist[s.id]?1:0);if(!p)return;gen[s.genero]=(gen[s.genero]||0)+p;const c=canalDe(s);can[c.id]=(can[c.id]||0)+p});
const maxAlta=Math.max(...CANAIS.map(alta))||1;
return CANAIS.filter(c=>!insc[c.id]&&!oculto[c.id]).map(c=>{const gs=[...new Set(SERIES.filter(s=>canalDe(s)===c).map(s=>s.genero))],g=gs.sort((a,b)=>(gen[b]||0)-(gen[a]||0))[0];
return {c,nota:(gen[g]||0)*2+(can[c.id]||0)*3+alta(c)/maxAlta,motivo:can[c.id]?'Você já viu séries deste canal':gen[g]?'Porque você gosta de '+g:'Em alta na semana'}}).sort((a,b)=>b.nota-a.nota).slice(0,5);
}
function recomendar(){
const el=document.getElementById('rec');if(!el)return;
el.innerHTML='<h2>Canais para você</h2>'+(recomendados().map(({c,motivo})=>`<div class="item"><a href="#canal-${c.id}"><b>${c.nome}</b><br><small class="mut">${motivo}</small>${previa(c)}</a><button data-seguir="${c.id}" aria-label="Seguir ${c.nome}">Seguir</button><button data-x="${c.id}" aria-label="Não recomendar ${c.nome}" title="Não mostrar este canal">✕</button></div>`).join('')||'<p class="mut">Não há outros canais para recomendar agora.</p>')+(desfazer!==null?'<div class="row"><button id="volta">Desfazer</button></div>':'')+'<div class="row"><button type="button" id="devolver">Voltar ao lugar</button></div>';
el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{desfazer=b.dataset.x;oculto[desfazer]=1;gravar('oculto',oculto);recomendar()});
if(desfazer!==null)document.getElementById('volta').onclick=()=>{delete oculto[desfazer];desfazer=null;gravar('oculto',oculto);recomendar()};
el.querySelectorAll('[data-seguir]').forEach(b=>b.onclick=()=>{insc[b.dataset.seguir]=1;gravar('insc',insc);avisar('✓ Inscrito no canal');canaisPerfil()});
}
function canaisPerfil(){
const l=CANAIS.filter(c=>insc[c.id]),b=document.getElementById('seg'),box=document.getElementById('seguidos');
b.innerHTML=`<b>${l.length}</b> ${l.length===1?'canal seguido':'canais seguidos'}`;
box.innerHTML=l.map(cCard).join('')||'<p class="mut">Você ainda não segue nenhum canal.</p>';
b.onclick=()=>{box.hidden=!box.hidden;b.setAttribute('aria-expanded',!box.hidden)};
recomendar();
}
function fundoPagina(noPerfil){
const url=noPerfil&&perfil.pagina;let f=document.getElementById('fundo-pg');
document.body.classList.toggle('com-fundo',!!url);
if(!f){f=document.createElement('div');f.id='fundo-pg';document.body.prepend(f)}
// <img> em vez de background-image: o CSS falha em silêncio com GIFs grandes
let im=f.firstElementChild;
if(!url){if(im)im.remove();return}
if(!im){im=document.createElement('img');im.alt='';f.append(im)}
if(im.getAttribute('src')!==url)im.src=url;
}
function telaPerfil(){
const frs=perfil.frase||'';
app.innerHTML=`<div class="pf-grid"><div><section class="pf"><div class="pf-capa">${perfil.capa?`<img id="fimg" src="${perfil.capa}" alt="" draggable="false">`:''}<label class="pf-fundo">${perfil.capa?'Trocar capa':'Adicionar capa'}<input id="arqf" type="file" accept="image/*" aria-label="Escolher capa"></label></div>
<label class="pf-av mold-${perfil.moldura||''}" title="Trocar foto">${perfil.foto?`<img src="${perfil.foto}" alt="Sua foto de perfil">`:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0"/></svg>'}<span>${perfil.foto?'Trocar foto':'Adicionar foto'}</span><input id="arq" type="file" accept="image/*" aria-label="Escolher foto de perfil"></label>
<span class="pf-titulo">Meu perfil</span><h1 id="meunick">${conta?esc(meuNick()):'Visitante'}</h1><p id="previa">${esc(frs)}</p>
<button id="seg" aria-expanded="false" aria-controls="seguidos"></button><div id="seguidos" hidden></div>
<p class="mut">Toque na foto ou arraste uma imagem até aqui. GIF animado: até 3 MB.</p>
<details class="pers" id="pers"${persAberto?' open':''}><summary>🎨 Personalizar perfil</summary>${conta?`<h3>Seu nick</h3><input id="nick" maxlength="20" value="${esc(meuNick())}" aria-label="Seu nick nos comentários"><p class="mut">Aparece nos seus comentários. Salva ao digitar.</p>`:''}<h3>Sua frase</h3><textarea id="frase" maxlength="200" rows="3" aria-label="Sua frase" placeholder="Conte sobre você ou sobre a série que quer criar">${esc(frs)}</textarea><div class="pf-fim"><span class="mut" id="cont">${frs.length}/200</span><button class="main" id="ok">Salvar perfil</button></div><h3>Moldura do avatar</h3><span class="molduras" role="group" aria-label="Moldura do avatar">${Object.entries(MOLDURAS).map(([k,n])=>`<button type="button" data-mold="${k}" aria-pressed="${(perfil.moldura||'')===k}">${n}</button>`).join('')}</span><h3>Foto e capa</h3><div class="row">${perfil.foto?'<button id="tirar">Remover foto</button>':''}${perfil.capa?'<button id="ajf">Ajustar capa</button> <button id="tirarf">Remover capa</button>':''}</div><h3>Plano de fundo</h3><p class="mut">A imagem aparece no fundo de todas as abas. GIF animado: até 15 MB.</p><div class="row"><label class="btn main">${perfil.pagina?'Trocar plano de fundo':'Escolher plano de fundo'}<input id="arqp" type="file" accept="image/*" class="some"></label>${perfil.pagina?'<button id="tirarp">Remover plano de fundo</button>':''}</div></details><p id="erro" role="alert"></p></section>
<section class="pf-box" id="ajuste" hidden><h2>Equilibre sua capa</h2><p class="mut">Arraste a foto na capa ou use os controles.</p><label>Horizontal<input type="range" id="cx" min="0" max="100"></label><label>Vertical<input type="range" id="cy" min="0" max="100"></label><label>Aproximar<input type="range" id="cz" min="1" max="3" step="0.01"></label><div class="row"><button class="main" id="fok">Salvar ajuste</button><button id="fnao">Cancelar</button></div></section>
<section class="pf-box" id="editor" hidden><h2>Ajuste sua foto</h2><p class="mut">Arraste para posicionar e use o controle para aproximar.</p><canvas id="tela" width="256" height="256" tabindex="0" aria-label="Posição da foto. Use as setas para mover."></canvas><input id="zoom" type="range" min="1" max="3" step="0.01" value="1" aria-label="Aproximar"><div class="row"><button class="main" id="usar">Usar esta foto</button><button id="cancelar">Cancelar</button></div></section>
<div id="atv"></div></div><aside id="rec" class="pf-box" aria-label="Canais recomendados"></aside></div>`;
atividade();
canaisPerfil();
const $=id=>document.getElementById(id),pf=app.querySelector('.pf'),cv=$('tela'),ctx=cv.getContext('2d');
let img=null,x=0,y=0,z=1,ant=null;
const salvar=()=>{perfil.frase=$('frase').value;gravar('perfil',perfil)};
const escala=()=>256/Math.min(img.width,img.height)*z;
const desenhar=()=>{const w=img.width*escala(),h=img.height*escala();x=Math.min(0,Math.max(256-w,x));y=Math.min(0,Math.max(256-h,y));ctx.fillStyle='#fff';ctx.fillRect(0,0,256,256);ctx.drawImage(img,x,y,w,h)};
const mover=(dx,dy)=>{x+=dx;y+=dy;desenhar()};
const abrir=f=>{if(!f)return;$('erro').textContent='';
if(f.type==='image/gif'){ // GIF vai inteiro, sem recorte, para não perder a animação
if(f.size>3e6){const m='Esse GIF tem '+(f.size/1e6).toFixed(1).replace('.',',')+' MB. O limite é 3 MB.';$('erro').textContent=m;avisar(m);$('arq').value=$('arqp').value='';return}
const r=new FileReader();r.onload=()=>{perfil.foto=r.result;salvar();telaPerfil()};r.readAsDataURL(f);return}
const i=new Image(),u=URL.createObjectURL(f);
i.onload=()=>{URL.revokeObjectURL(u);img=i;z=1;$('zoom').value=1;x=(256-i.width*escala())/2;y=(256-i.height*escala())/2;$('editor').hidden=false;desenhar();$('editor').scrollIntoView({block:'nearest'})};
i.onerror=()=>{URL.revokeObjectURL(u);$('erro').textContent='Não foi possível abrir esse arquivo. Escolha uma imagem JPG ou PNG.'};i.src=u};
const fundoPerfil=f=>{if(!f)return;const i=new Image(),u=URL.createObjectURL(f);
i.onload=()=>{URL.revokeObjectURL(u);const c=document.createElement('canvas'),k=Math.min(1,1200/i.width,1200/i.height);c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);perfil.capa=c.toDataURL('image/jpeg',.8);delete perfil.cx;delete perfil.cy;delete perfil.cz;salvar();telaPerfil();document.getElementById('ajf').click()};
i.onerror=()=>{URL.revokeObjectURL(u);$('erro').textContent='Não foi possível abrir esse arquivo. Escolha uma imagem JPG ou PNG.'};i.src=u};
$('arqf').onchange=e=>fundoPerfil(e.target.files[0]);
$('pers').ontoggle=e=>persAberto=e.target.open;
app.querySelectorAll('[data-mold]').forEach(b=>b.onclick=()=>{perfil.moldura=b.dataset.mold;salvar();telaPerfil();avisar('✓ Moldura salva')});
if($('tirarf'))$('tirarf').onclick=()=>{delete perfil.capa;delete perfil.cx;delete perfil.cy;delete perfil.cz;salvar();telaPerfil()};
const capa=app.querySelector('.pf-capa'),fi=$('fimg');
let pos,antf=null;
const lido=()=>({cx:perfil.cx??50,cy:perfil.cy??50,cz:perfil.cz??1});
const pintar=v=>{if(!fi)return;fi.style.objectPosition=fi.style.transformOrigin=v.cx+'% '+v.cy+'%';fi.style.transform=`scale(${v.cz})`};
const controles=()=>['cx','cy','cz'].forEach(k=>$(k).value=pos[k]);
const fechar=()=>{$('ajuste').hidden=true;capa.classList.remove('mexe');pintar(lido())};
pintar(lido());
['cx','cy','cz'].forEach(k=>$(k).oninput=e=>{pos[k]=+e.target.value;pintar(pos)});
if($('ajf'))$('ajf').onclick=()=>{pos=lido();controles();$('ajuste').hidden=false;capa.classList.add('mexe')};
$('fok').onclick=()=>{Object.assign(perfil,pos);salvar();fechar()};
$('fnao').onclick=fechar;
capa.onpointerdown=e=>{if($('ajuste').hidden||e.target.closest('label'))return;capa.setPointerCapture(e.pointerId);antf=e};
capa.onpointermove=e=>{if(!antf)return;const W=capa.clientWidth,H=capa.clientHeight,k=Math.max(W/fi.naturalWidth,H/fi.naturalHeight)*pos.cz,sx=fi.naturalWidth*k-W,sy=fi.naturalHeight*k-H,lim=n=>Math.min(100,Math.max(0,n));
if(sx>1)pos.cx=lim(pos.cx-(e.clientX-antf.clientX)/sx*100);if(sy>1)pos.cy=lim(pos.cy-(e.clientY-antf.clientY)/sy*100);antf=e;pintar(pos);controles()};
capa.onpointerup=capa.onpointercancel=()=>antf=null;
$('arqp').onchange=e=>{const f=e.target.files[0];if(!f)return;
if(f.type==='image/gif'){
if(f.size>15e6){const m='Esse GIF tem '+(f.size/1e6).toFixed(1).replace('.',',')+' MB. O limite é 15 MB.';$('erro').textContent=m;avisar(m);$('arq').value=$('arqp').value='';return}
const r=new FileReader();r.onload=()=>{perfil.pagina=r.result;salvar();telaPerfil();
avisar('✓ Plano de fundo salvo')};r.readAsDataURL(f);return}
const i=new Image(),u=URL.createObjectURL(f);
i.onload=()=>{URL.revokeObjectURL(u);const c=document.createElement('canvas'),k=Math.min(1,1600/i.width,1600/i.height);c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);perfil.pagina=c.toDataURL('image/jpeg',.75);salvar();telaPerfil()};
i.onerror=()=>{URL.revokeObjectURL(u);$('erro').textContent='Não foi possível abrir esse arquivo. Escolha uma imagem JPG ou PNG.'};i.src=u};
if($('tirarp'))$('tirarp').onclick=()=>{delete perfil.pagina;salvar();telaPerfil()};
fundoPagina(true);
$('arq').onchange=e=>{abrir(e.target.files[0]);e.target.value=''};
pf.ondragover=e=>{e.preventDefault();pf.classList.add('solta')};
pf.ondragleave=()=>pf.classList.remove('solta');
pf.ondrop=e=>{e.preventDefault();pf.classList.remove('solta');(e.target.closest('.pf-capa')?fundoPerfil:abrir)(e.dataTransfer.files[0])};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ant=e};
cv.onpointermove=e=>{if(!ant)return;const k=256/cv.clientWidth;mover((e.clientX-ant.clientX)*k,(e.clientY-ant.clientY)*k);ant=e};
cv.onpointerup=cv.onpointercancel=()=>ant=null;
cv.onkeydown=e=>{const d={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];if(d){e.preventDefault();mover(...d)}};
$('zoom').oninput=e=>{const n=+e.target.value,k=n/z;x=128-(128-x)*k;y=128-(128-y)*k;z=n;desenhar()};
$('usar').onclick=()=>{perfil.foto=cv.toDataURL('image/jpeg',.85);salvar();telaPerfil()};
$('cancelar').onclick=()=>$('editor').hidden=true;
if($('tirar'))$('tirar').onclick=()=>{delete perfil.foto;salvar();telaPerfil()};
if($('nick'))$('nick').oninput=e=>{const v=e.target.value.trim().replace(/\s+/g,'_');(perfil.nicks=perfil.nicks||{})[euId()]=v;$('meunick').textContent=meuNick();gravar('perfil',perfil)};
$('frase').oninput=e=>{$('cont').textContent=e.target.value.length+'/200';$('previa').textContent=e.target.value;$('ok').textContent='Salvar perfil'};
$('ok').onclick=()=>{salvar();$('ok').textContent='Perfil salvo'};
}
function render(){
const h=location.hash.slice(1)||'inicio';
fundoPagina(true);
document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+(h.startsWith('canal-')?'canais':h)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
if(h==='inicio'){
telaInicio();
}else if(h==='feed'){
telaFeed();
}else if(h==='postar'){
telaPostar();
}else if(h==='ranking'){
app.innerHTML='<h1>Rankings</h1><p class="mut">Os números são de exemplo.</p>'+'<div class="podios">'+ranking('Mais curtidos da semana',nLikes,'curtidas')+ranking('Mais comentados da semana',nComs,'comentários')+'</div>';
}else if(h==='filtro'){
telaFiltro();
}else if(h==='canais'){
telaCanais();
}else if(h.startsWith('canal-')&&CANAIS[h.slice(6)]){
const c=CANAIS[h.slice(6)],l=SERIES.filter(s=>canalDe(s)===c),top=[...l].sort((a,b)=>nLikes(b)-nLikes(a))[0];
app.innerHTML=`<div class="banner" style="background:linear-gradient(120deg,hsl(${190+c.id*70} 65% 40%),hsl(${265+c.id*70} 55% 30%))"></div><h1>${c.nome}</h1><p>${c.desc}</p><button class="main" id="sub" aria-pressed="${!!insc[c.id]}">${insc[c.id]?'Inscrito':'Inscrever-se'}</button> <button id="apoiar">Apoiar o criador</button> <button type="button" class="apoia-ian">Apoiar o IAnimes</button>
<h2>Ficha do estúdio de IA</h2><div class="ep">${c.ia}</div><h2>Agenda de estreias</h2><div class="ep">Episódios novos às ${c.dia}.</div>${rail('Destaque da semana',[top])}${rail('Séries do canal',l)}`;
apoiar.onclick=()=>abrirApoio(c);
sub.onclick=()=>{insc[c.id]?delete insc[c.id]:insc[c.id]=1;gravar('insc',insc);render();avisar(insc[c.id]?'✓ Inscrito no canal':'Inscrição cancelada')};
}else if(h==='perfil'){
telaPerfil();
}else if(h==='salvos'){
app.innerHTML='<h2>Salvos</h2>'+grid(SERIES.filter(s=>favs.includes(s.id)),'Toque em “Salvar” numa série para guardá-la aqui.');
}else{
const s=SERIES.find(x=>'serie-'+x.id===h);
if(!s){app.innerHTML='<p>Série não encontrada. <a href="#inicio"><u>Voltar ao início</u></a></p>';return}
vistas.add(s.id);
hist[s.id]=Date.now();gravar('hist',hist);
app.innerHTML=`<h1>${s.titulo}</h1><p class="mut">${s.genero}, no <a href="#canal-${canalDe(s).id}"><u>${canalDe(s).nome}</u></a></p><p>${s.sinopse}</p><h2>Episódios</h2>${s.eps.map((e,i)=>`<div class="ep"><h3>${e.n||i+1}. ${e.nome}</h3>${e.yt?`<iframe src="https://www.youtube.com/embed/${e.yt}" title="Episódio no YouTube" style="width:100%;aspect-ratio:16/9;border:0" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`:`<video src="${e.video}" controls playsinline preload="metadata"></video>`}</div>`).join('')||'<p class="mut">Ainda não há episódios.</p>'}${s.eps.length?'<p class="mut">Curtiu assistir? O IAnimes é novo e seu apoio ajuda a manter o site no ar.</p>':''}<div class="canal-ep"><a href="#canal-${canalDe(s).id}">${canalDe(s).foto?`<img class="foto" src="${canalDe(s).foto}" alt="">`:`<span class="foto" style="background:hsl(${190+canalDe(s).id*70} 60% 40%)">${canalDe(s).nome.slice(-1)}</span>`}<span><b>${canalDe(s).nome}</b><br><small class="mut" id="nsubs">${canalDe(s).subs+(insc[canalDe(s).id]?1:0)} inscritos</small></span></a><button type="button" class="main" id="seguir" aria-pressed="${!!insc[canalDe(s).id]}">${insc[canalDe(s).id]?'Inscrito':'Inscrever-se'}</button></div><div class="row"><button id="like" aria-pressed="${!!curt[s.id]}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-8c2 0 3 1 3 3l-1 4h6c1 0 2 1 2 2l-2 6c0 1-1 2-2 2H7"/></svg>${curt[s.id]?'Curtido':'Curtir'} (${nLikes(s)})</button><button id="fav" aria-pressed="${favs.includes(s.id)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>${favs.includes(s.id)?'Remover dos salvos':'Salvar'}</button><button id="apoiar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-5-8-11a4 4 0 018-2 4 4 0 018 2c0 6-8 11-8 11z"/></svg>Apoiar o criador</button><button type="button" class="apoia-ian"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg>Apoiar o IAnimes</button></div><h2>Comentários</h2><form id="fc" class="row"><input id="txt" required maxlength="300" placeholder="Escreva um comentário" aria-label="Comentário"><button class="main">Comentar</button></form>${listaComs(s.id)}`;
like.onclick=()=>{curt[s.id]?delete curt[s.id]:curt[s.id]=Date.now();gravar('curt',curt);render();avisar(curt[s.id]?'✓ Você curtiu':'Curtida removida')};
apoiar.onclick=()=>abrirApoio(canalDe(s));
seguir.onclick=()=>{const c=canalDe(s);insc[c.id]?delete insc[c.id]:insc[c.id]=1;gravar('insc',insc);seguir.textContent=insc[c.id]?'Inscrito':'Inscrever-se';nsubs.textContent=c.subs+(insc[c.id]?1:0)+' inscritos';seguir.setAttribute('aria-pressed',!!insc[c.id]);avisar(insc[c.id]?'✓ Inscrito no canal':'Inscrição cancelada')};
fc.onsubmit=e=>{e.preventDefault();if(!logado())return;if(!txt.value.trim())return;(com[s.id]=com[s.id]||[]).unshift(novoComentario(txt.value.trim()));gravar('com',com);render();avisar('✓ Comentário enviado')};
fav.onclick=()=>{favs=favs.includes(s.id)?favs.filter(x=>x!==s.id):[...favs,s.id];try{localStorage.setItem('favs',JSON.stringify(favs))}catch(e){}render();avisar(favs.includes(s.id)?'✓ Série salva':'Removida dos salvos')};
}}
onhashchange=()=>{render();scrollTo(0,0)};
render();

