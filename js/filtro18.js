// Filtro +18: analisa quadros do vídeo no navegador antes de publicar (nsfwjs).
// Atenção: por rodar no navegador, pode ser contornado. Com back-end, repita a checagem no servidor.
const FILTRO_SCRIPTS=['https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.18.0/dist/tf.min.js','https://cdn.jsdelivr.net/npm/nsfwjs@2.4.2/dist/nsfwjs.min.js'];
const FILTRO_MODELO='https://cdn.jsdelivr.net/gh/infinitered/nsfwjs@master/models/mobilenet_v2/';
const LIMIAR=.6; // soma de "Porn" + "Hentai" que bloqueia o vídeo (menor = mais rígido)
let modeloFiltro=null;
const carregarScript=src=>new Promise((ok,falha)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();falha(new Error(src))};document.head.appendChild(s)});
async function carregarFiltro(){
if(modeloFiltro)return modeloFiltro;
for(const src of FILTRO_SCRIPTS)await carregarScript(src);
return modeloFiltro=await nsfwjs.load(FILTRO_MODELO);
}
const esperar=(v,evento)=>new Promise((ok,falha)=>{const t=setTimeout(()=>falha(new Error('tempo esgotado')),15000);v.addEventListener(evento,()=>{clearTimeout(t);ok()},{once:true});v.addEventListener('error',()=>{clearTimeout(t);falha(new Error('vídeo'))},{once:true})});
async function temConteudoAdulto(arquivo){
const modelo=await carregarFiltro(),v=document.createElement('video'),url=URL.createObjectURL(arquivo);
try{
v.muted=true;v.playsInline=true;v.preload='auto';
const pronto=esperar(v,'loadeddata');v.src=url;await pronto;
if(!isFinite(v.duration)||!v.videoWidth)throw new Error('vídeo sem imagem ou duração');
const quadros=Math.min(120,Math.max(5,Math.ceil(v.duration/2))),tela=document.createElement('canvas');
tela.width=tela.height=224;
for(let i=0;i<quadros;i++){
const movido=esperar(v,'seeked');v.currentTime=v.duration*(i+.5)/quadros;await movido;
tela.getContext('2d').drawImage(v,0,0,224,224);
const notas=await modelo.classify(tela);
if(notas.filter(n=>n.className==='Porn'||n.className==='Hentai').reduce((a,n)=>a+n.probability,0)>=LIMIAR)return true;
}
return false;
}finally{URL.revokeObjectURL(url)}
}
// Só libera se a análise terminar e não encontrar nada; se falhar, não publica.
async function liberado(arquivo,mostrar){
mostrar('Verificando o vídeo','Aguarde. Estamos conferindo se há conteúdo +18.');
try{
if(!await temConteudoAdulto(arquivo))return true;
mostrar('Vídeo bloqueado','Conteúdo pornográfico (+18) não é permitido no site.');
}catch(e){console.error(e);mostrar('Não foi possível verificar','O vídeo não foi publicado. Confira a internet ou tente outro arquivo.')}
return false;
}

