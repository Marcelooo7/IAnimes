// Molduras animadas: um SVG transparente por cima do avatar (o avatar corta o que passa da borda)
(()=>{
const parado=matchMedia('(prefers-reduced-motion:reduce)').matches;
const anim=(a)=>parado?'':a;
const gira=(dur,de=0,ate=360)=>anim(`<animateTransform attributeName="transform" type="rotate" from="${de} 68 68" to="${ate} 68 68" dur="${dur}s" repeatCount="indefinite"/>`);
const pisca=(dur,ini,v='0;1;0')=>anim(`<animate attributeName="opacity" values="${v}" dur="${dur}s" begin="-${ini}s" repeatCount="indefinite"/>`);
const volta=(n,f)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n} 68 68)">${f(i)}</g>`).join('');
const anel=(cor,l=3)=>`<circle cx="68" cy="68" r="51" fill="none" stroke="${cor}" stroke-width="${l}"/>`;
const chama=(i)=>`<path d="M61 19Q59 10 68 1Q67 9 74 13Q77 17 75 19Z" fill="${i%2?'#ffb300':'#ff5a1f'}">${anim(`<animate attributeName="d" dur="${.6+i%3*.15}s" repeatCount="indefinite" values="M61 19Q59 10 68 1Q67 9 74 13Q77 17 75 19Z;M61 19Q58 12 63 6Q68 11 72 7Q77 15 75 19Z;M61 19Q59 10 68 1Q67 9 74 13Q77 17 75 19Z"/>`)}</path>`;
const petala='<path d="M68 8C74 9 76 17 68 22C60 17 62 9 68 8Z" fill="#ff9ec4" stroke="#e8467c"/>';
const orelha=(x,d)=>`<g><path d="M${x} 34L${x+d*2} 3L${x+d*30} 18Z" fill="#2b2233" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M${x+d*5} 25L${x+d*6} 11L${x+d*19} 18Z" fill="#ff8fb8"/>${anim(`<animateTransform attributeName="transform" type="rotate" values="0 ${x} 30;0 ${x} 30;${-d*12} ${x} 30;0 ${x} 30" keyTimes="0;.8;.9;1" dur="2.4s" repeatCount="indefinite"/>`)}</g>`;
const desenhos={
chamas:anel('#ff7a1a',5)+volta(16,chama),
petalas:anel('#ffc2da')+`<g>${volta(8,()=>petala)}${gira(14)}</g>`+volta(5,i=>`<circle cx="68" cy="9" r="2.5" fill="#fff">${pisca(2,i*.4)}</circle>`),
galaxia:anel('#6d4aff',4)+`<g><circle cx="68" cy="17" r="51" fill="none"/><path d="M68 13A55 55 0 01123 68" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/><circle cx="123" cy="68" r="6" fill="#fff"/>${gira(4)}</g><g><path d="M68 123A55 55 0 0113 68" fill="none" stroke="#f472b6" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="68" r="4" fill="#fde68a"/>${gira(4)}</g>`+volta(9,i=>`<path d="M68 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff">${pisca(1.8,i*.55)}</path>`),
raios:anel('#38bdf8',4)+volta(6,i=>`<path d="M58 19L66 7L68 14L79 3L73 18L70 12Z" fill="#fff" stroke="#22a7f0" stroke-width="2">${pisca(.9,i*.37,'0;1;0;1;0;0')}</path>`),
gato:anel('#ff8fb8',5)+orelha(24,1)+orelha(112,-1)};
const url=k=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 136 136">${desenhos[k]}</svg>`);
function aplicar(){
document.querySelectorAll('.pf-av,.meu-av,.cm-av').forEach(el=>{
if(el.parentElement.classList.contains('enf'))return;
const k=Object.keys(desenhos).find(n=>el.classList.contains('mold-'+n));if(!k)return;
const w=document.createElement('span');w.className='enf'+(el.matches('.pf-av')?' enf-pf':el.matches('.meu-av')?' enf-meu':'');
const im=document.createElement('img');im.className='enf-img';im.alt='';im.src=url(k);
el.replaceWith(w);w.append(el,im)})}
new MutationObserver(aplicar).observe(document.body,{childList:true,subtree:true});aplicar();
})();
