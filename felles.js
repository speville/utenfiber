// ====== FYLL INN HER. GJELDER ALLE SIDENE ======
const VERVEKODE = 'RC-DF-14634635-87726-8';
const BONUS = 470;       // kr til ny kunde. Starlink viser beløpet når du åpner vervelenken
const GRUPPE = '';       // lenke til Facebook-gruppen
const KONTAKT = '';      // navn, adresse og e-post, vises nederst
const PRIS = {b100:370, b200:585, bmax:850, r100:505, rub:1065};   // kr per måned, sjekket i kassen 28. desember 2026
const FRAKT = 277;       // kr
const VENT = 55;         // kr per måned i ventemodus, uoffisielt
// Tilbud på Mini-antennen. Etter siste dag går hele siden tilbake til vanlig pris av seg selv (ÅÅÅÅ-MM-DD).
const MINI = {vanlig:2855, tilbud:1998.5, til:'2026-12-31', sjekket:'2026-12-28'};
// Kampanje på Bolig for nye kunder. Slår seg av selv etter siste dag.
const KAMPANJE = {navn:'Juletilbud', til:'2026-12-26', rabatt:0.5, md:6};
// ===============================================
const $=i=>document.getElementById(i), alle=(s,f)=>document.querySelectorAll(s).forEach(f);
const tall=n=>Math.round(n).toLocaleString('nb-NO'), kr=n=>tall(n)+'\u00a0kr', krx=n=>n.toLocaleString('nb-NO',{minimumFractionDigits:n%1?2:0})+'\u00a0kr';
const IDAG=new Date().toLocaleDateString('sv-SE'), MINIPAA=IDAG<=MINI.til, SETT=MINIPAA?MINI.tilbud:MINI.vanlig;
const fyll=(e,v)=>e.style.setProperty('--r',Math.min(1,Math.max(0,(v-e.min)/(e.max-e.min))));

const igjen=til=>{const n=Math.round((Date.parse(til)-Date.parse(IDAG))/864e5);return n<1?'I dag er siste dag':n===1?'I morgen er siste dag':`Det er ${n} dager igjen`};
const lenke=side=>`https://starlink.com/no/${side}?referral=${VERVEKODE}`;

// koden vår på alle lenker til Starlink
alle('a[href*="starlink.com"]',e=>{const u=new URL(e.href);u.searchParams.set('referral',VERVEKODE);e.href=u});
alle('.bonus',e=>e.textContent=tall(BONUS));
alle('.sett',e=>e.textContent=krx(SETT));
// tilbud med dato: data-til skjules etter dagen, data-fra vises fra dagen. data-mini er det som legges til prisen på Mini
alle('[data-til]',e=>e.hidden=IDAG>e.dataset.til);
alle('[data-fra]',e=>e.hidden=IDAG<e.dataset.fra);
alle('[data-mini]',e=>e.textContent=krx(SETT+ +e.dataset.mini));
alle('.fb',e=>{if(!GRUPPE||e.href)return;const a=document.createElement('a');a.className='fb';a.href=GRUPPE;a.target='_blank';a.rel='noopener';a.append(...e.childNodes);a.querySelector('span').textContent='Bli med i gruppen';e.replaceWith(a)});
if(KONTAKT&&$('eier'))$('eier').textContent='Ansvarlig for siden: '+KONTAKT;
if(KONTAKT&&$('kontakt')){$('kontakt').hidden=false;$('kontakttekst').textContent=KONTAKT}

// en knapp skal alltid være synlig: linjen nederst vises når ingen av de store er det
const synlig=new Set();let sett1=false;
function fast(){$('fast')?.classList.toggle('paa',sett1&&document.body.dataset.state!=='nei'&&!synlig.size)}
const oye=new IntersectionObserver(es=>{sett1=true;for(const e of es)synlig[e.isIntersecting?'add':'delete'](e.target);fast()},{threshold:.9});
alle('.cta,.grp .fb,footer',e=>oye.observe(e));

// smellet: svaret står der med en gang, men pengene får tid til å fly. De kastes opp fra tallet og faller ned gjennom hele skjermen
const ROLIG=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lag;
function kast(r,slag,n){
  if(ROLIG||document.hidden||!document.body.animate)return;
  if(!lag){lag=document.createElement('div');lag.className='smell';lag.setAttribute('aria-hidden','true');document.body.append(lag)}
  const H=innerHeight,g=1.35*H,R=Math.random;
  for(let i=0;i<n&&lag.childElementCount<120;i++){
    const b=document.createElement('i');b.className=slag;b.style.setProperty('--n',i%3);if(slag==='mynt')b.textContent='kr';lag.append(b);
    const s=.72+.56*R(),x=r.left+r.width*(.08+.84*R()),y=r.top+r.height*(.25+.5*R()),vx=(R()-.5)*Math.min(innerWidth*.95,820),vy=-(n<9?.45+.2*R():.6+.5*R())*H,v=(R()-.5)*560,
      T=(-vy+Math.sqrt(vy*vy+2*g*(H-y+70)))/g,k=[];
    for(let j=0;j<=24;j++){const t=T*j/24;k.push({opacity:1,transform:`translate(${x+vx*t}px,${y+vy*t+g*t*t/2}px) rotate(${v*t}deg) scale(${s*Math.min(1,.55+t*5)})`})}
    b.animate(k,{duration:T*1000,delay:n<9?0:R()*320,fill:'forwards'}).onfinish=()=>b.remove()}}
function smell(e,slag='mynt',trykk){
  if(trykk)try{navigator.vibrate?.(12)}catch{}
  if(ROLIG||document.hidden||!e?.animate)return;
  e.animate([{transform:'scale(.84)'},{transform:'scale(1.07)',offset:.5},{transform:'none'}],{duration:190,easing:'ease-out'});
  let r=e.getBoundingClientRect();if((r.bottom<20||r.top>innerHeight-20)&&trykk?.getBoundingClientRect)r=trykk.getBoundingClientRect(); // er tallet utenfor skjermen, kommer de fra det du trykket på
  kast(r,slag,36)}
document.addEventListener('touchstart',()=>{},{passive:true}); // gir :active med en gang på iPhone

// sidene våre åpner med en gang: Chrome gjør dem klare når du holder over eller trykker på en lenke
if(HTMLScriptElement.supports?.('speculationrules')){const r=document.createElement('script');r.type='speculationrules';
  r.textContent=JSON.stringify({prerender:[{where:{and:[{href_matches:'/*'},{not:{selector_matches:'[target=_blank]'}}]},eagerness:'moderate'}]});document.head.append(r)}

// kopier-knapper: data-kopi er id-en til teksten, eller tom for lenken i den store knappen
async function kopier(knapp,tekst,ferdig='Kopiert'){const t=knapp.textContent;let ok=1;try{await navigator.clipboard.writeText(tekst)}catch{ok=0}knapp.textContent=ok?ferdig:'Kunne ikke kopiere';setTimeout(()=>knapp.textContent=t,2200)}
alle('[data-kopi]',k=>k.addEventListener('click',()=>k.dataset.kopi?kopier(k,$(k.dataset.kopi).textContent.trim()):kopier(k,document.querySelector('.cta').href,'Lenken er kopiert')));

// stolper: [navn, beløp, liten tekst, best]
const stolper=(id,rader,f=kr)=>{const m=Math.max(...rader.map(r=>r[1]));$(id).innerHTML=rader.map(([n,v,t,b])=>`<div class="bar${b?' best':''}"><div><span>${n}</span><b>${f(v)}</b></div><i style="width:${v/m*100}%"></i><small>${t}</small></div>`).join('')};

// nordlyset
if($('au')){let a='';for(let x=250;x<1600;x+=12){const y=196+44*Math.sin(x/168)+17*Math.sin(x/57),h=105+62*Math.sin(x/93+1)+26*Math.sin(x/17),o=Math.min(1,(x-250)/620)*(.3+.6*(.5+.5*Math.sin(x/131+2)));a+=`<rect x="${x}" y="${(y-h).toFixed(1)}" width="12.7" height="${h.toFixed(1)}" opacity="${o.toFixed(2)}"/>`}$('au').innerHTML=a}

// teksten i de gule knappene krymper hvis den ikke får plass
function passKnapp(){alle('.cta b',b=>{b.style.fontSize='';const plass=b.parentNode.clientWidth,trenger=b.scrollWidth;if(trenger>plass)b.style.fontSize=parseFloat(getComputedStyle(b).fontSize)*plass/trenger*.98+'px'})}
const knapper=new ResizeObserver(()=>requestAnimationFrame(passKnapp));alle('.cta',e=>knapper.observe(e));document.fonts?.ready.then(passKnapp);
