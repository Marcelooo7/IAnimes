(()=>{
const menu=el_('menu-criador'),botao=el_('abre-criador'),ehCriador=()=>conta?.tipo==='criador';
botao.onclick=()=>menu.showModal();el_('fecha-menu').onclick=()=>menu.close();
menu.onclick=e=>{if(e.target===menu||e.target.closest('a'))menu.close()};
const pintar0=pintarLogin;
pintarLogin=()=>{pintar0();botao.hidden=!ehCriador();document.body.classList.toggle('criador',ehCriador())};
const meu=()=>ler('meucanal')[conta.email]||{nome:'',desc:''};
function meuCanal(){
const d=meu();
app.innerHTML=`<h1>Meu canal</h1><div class="meu-av mold-${perfil.moldura||''}">${perfil.foto?`<img src="${perfil.foto}" alt="Seu avatar">`:''}</div><p><a href="#perfil"><u>Trocar avatar (aceita GIF) e moldura no perfil</u></a></p><section class="pf-box" id="mc"><label>Nome do canal<input id="mc-nome" maxlength="40" value="${esc(d.nome).replace(/"/g,'&quot;')}"></label><label>Descrição<textarea id="mc-desc" maxlength="200" rows="3">${esc(d.desc)}</textarea></label><label>Link de apoio único (Mercado Pago)<input id="mc-uma" type="url" value="${esc(d.uma||'').replace(/"/g,'&quot;')}"></label><label>Link de apoio mensal (opcional)<input id="mc-mes" type="url" value="${esc(d.mes||'').replace(/"/g,'&quot;')}"></label><button class="main" id="mc-ok">Salvar</button> <span id="mc-aviso" role="status"></span></section><div class="row"><a class="btn" href="#postar">Postar vídeo</a></div>`;
el_('mc-ok').onclick=()=>{const [uma,mes]=['mc-uma','mc-mes'].map(i=>el_(i).value.trim());
if([uma,mes].some(u=>u&&!/^https:\/\/(mpago\.la|link\.mercadopago\.com\.br|(www\.)?mercadopago\.com\.br)\//.test(u))){el_('mc-aviso').textContent='Use um link do Mercado Pago (https).';return}
const t=ler('meucanal');t[conta.email]={nome:el_('mc-nome').value.trim(),desc:el_('mc-desc').value.trim(),uma,mes};gravar('meucanal',t);el_('mc-aviso').textContent='Salvo.'};
}
function painel(){
const c=CANAIS[0],l=SERIES.filter(s=>canalDe(s)===c).sort((a,b)=>nLikes(b)-nLikes(a)),max=Math.max(1,...l.map(nLikes));
const hoje=Object.values(posts).flat().filter(t=>Date.now()-t<DIA).length;
const num=(n,t)=>`<div><b>${n.toLocaleString('pt-BR')}</b>${t}</div>`;
app.innerHTML=`<h1>Dashboard</h1><p class="mut">Números de exemplo (${c.nome}). Só as postagens são as deste navegador.</p><div class="nums">${num(c.subs,'inscritos')}${num(nViews(c),'visualizações')}${num(soma(c,nLikes),'curtidas')}${num(soma(c,nComs),'comentários')}${num(hoje,'postagens em 24 h')}</div><section class="pf-box"><h2>Curtidas por série</h2>${l.map(s=>`<div>${s.titulo}: ${nLikes(s)}<div class="barra" style="width:${nLikes(s)/max*100}%"></div></div>`).join('')}</section>`;
}
const telas={'#meucanal':meuCanal,'#dashboard':painel},render0=render;
render=()=>{const tela=telas[location.hash];if(!tela)return render0();
fundoPagina(true);document.querySelectorAll('nav a').forEach(a=>a.removeAttribute('aria-current'));
if(ehCriador())return tela();
app.innerHTML='<h1>Área do criador</h1><p class="mut">Entre com uma conta de criador.</p><button class="main" id="ec">Entrar como criador</button>';el_('ec').onclick=()=>abrirLogin('criador')};
pintarLogin();if(telas[location.hash])render();
})();

