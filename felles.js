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

// smellet: tallet spretter og mynter, noter eller skjermer spruter ut i samme øyeblikk som du trykker. Selve svaret venter aldri på dette
const ROLIG=matchMedia('(prefers-reduced-motion:reduce)').matches;
function smell(e,slag='mynt',trykk){
  if(trykk)try{navigator.vibrate?.(12)}catch{}
  if(ROLIG||document.hidden||!e?.animate)return;
  e.animate([{transform:'scale(.84)'},{transform:'scale(1.07)',offset:.5},{transform:'none'}],{duration:170,easing:'ease-out'});
  const r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  document.querySelector('.smell')?.remove();
  const lag=document.createElement('div');lag.className='smell';lag.setAttribute('aria-hidden','true');
  for(let i=0;i<18;i++){const b=document.createElement('i');b.className=slag;if(slag==='mynt')b.textContent='kr';
    b.style.cssText=`left:${r.left+r.width*(.1+.8*Math.random())}px;top:${r.top+r.height*(.3+.4*Math.random())}px;--n:${i%3}`;lag.append(b);
    const x=(Math.random()-.5)*Math.min(innerWidth*.8,460),y=-70-Math.random()*150,v=(Math.random()-.5)*540;
    b.animate([{transform:'scale(.5)',opacity:1},{transform:`translate(${x*.7}px,${y}px) rotate(${v*.6}deg)`,opacity:1,offset:.42,easing:'ease-in'},{transform:`translate(${x}px,${y+190}px) rotate(${v}deg)`,opacity:0}],{duration:520+Math.random()*260,easing:'cubic-bezier(.12,.85,.35,1)',fill:'forwards'})}
  document.body.append(lag);setTimeout(()=>lag.remove(),820)}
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
