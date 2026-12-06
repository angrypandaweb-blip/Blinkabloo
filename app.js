/* Blinkabloo app logic. Everything runs on the device; nothing is sent anywhere. */
{
const D=window.BB,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=a=>a[Math.floor(Math.random()*a.length)],ri=n=>Math.floor(Math.random()*n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>fmt(new Date()),pad=n=>String(n).padStart(2,'0');
const clone=o=>JSON.parse(JSON.stringify(o));

const PRO=()=>M.pro||!!(M.sub&&M.sub.until>Date.now());
/* ---------- crash handling: friendly message + local log for grown-ups ---------- */
const CRASH=[];
const logErr=(m)=>{CRASH.push(new Date().toLocaleString()+' '+String(m).slice(0,200));if(CRASH.length>20)CRASH.shift();try{localStorage.setItem('bb-crash',JSON.stringify(CRASH))}catch(e){}};
window.addEventListener('error',e=>{logErr(e.message);try{toast(ic('again')+' '+t('oops'))}catch(_){}});
window.addEventListener('unhandledrejection',e=>logErr(e.reason&&e.reason.message||e.reason));

/* ---------- storage: device meta + one save per kid ---------- */
const store={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const SDEF={voice:true,rate:1,captions:true,limit:0,breakEvery:20,motion:false,safety:true,lang:'auto',hols:{},online:false,vol:.8,sfx:true,music:true,paper:'auto',smartScan:true,notify:false,bigText:false,contrast:false,lefty:false};
let M=store.get('bb-meta')||{};
M.settings=Object.assign({},SDEF,M.settings||{});M.profiles=M.profiles||[];M.pro=!!M.pro;M.sub=M.sub||null;
const PDEF={name:'',avatar:0,onboarded:false,found:{},colors:[],cards:[],endings:[],badges:[],stars:0,xp:0,streak:{last:'',count:0},sounds:0,fx:[],quests:0,cardsMade:0,battles:0,wins:0,trades:0,clues:[],cases:0,round:{n:1,scans:0},today:{date:'',secs:0},quest:{date:'',done:false},holQuest:{key:'',got:[]},holUnlocked:[],decks:['A','B','C'],friends:[],reqs:[],blocked:[],player:null,nextCard:1,tut:0};
if(!M.profiles.length){M.profiles=[{id:'k1'}];M.cur='k1'}
if(!M.profiles.find(p=>p.id===M.cur))M.cur=M.profiles[0].id;
let S;
const loadKid=id=>{S=Object.assign(clone(PDEF),store.get('bb-p-'+id)||{});S.round=Object.assign({n:1,scans:0},S.round)};
loadKid(M.cur);
let saveTimer;
const saveNow=()=>{const p=M.profiles.find(p=>p.id===M.cur);if(p){p.name=S.name;p.avatar=S.avatar}store.set('bb-meta',M);return store.set('bb-p-'+M.cur,S)};
const save=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,250)};
window.addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});

/* ---------- language, region ---------- */
const REG=(()=>{for(const l of (navigator.languages||[navigator.language||''])){const m=/[-_]([A-Za-z]{2})$/.exec(l);if(m)return m[1].toUpperCase()}const tz=(Intl.DateTimeFormat().resolvedOptions().timeZone||'');const map={'Africa/Johannesburg':'ZA','America/New_York':'US','America/Chicago':'US','America/Los_Angeles':'US','Europe/London':'GB','Asia/Kolkata':'IN','Asia/Shanghai':'CN','Australia/Sydney':'AU'};return map[tz]||''})();
let LANG='en';
const pickLang=()=>{const s=M.settings.lang;if(s&&s!=='auto'&&I18N[s])return s;for(const l of (navigator.languages||[navigator.language||'en'])){const b=l.slice(0,2).toLowerCase();if(I18N[b])return b}return 'en'};
const VLANG={en:'en-US',af:'af-ZA',zu:'zu-ZA',es:'es-ES',fr:'fr-FR',pt:'pt-BR',ar:'ar',zh:'zh-CN'};
const EXTRA={oops:"Oops! Bloo tripped. Everything is still saved.",offline:"You're offline. Everything still works!",tut1:"This is the scanner. Point it at things to find monsters, clues or silly surprises!",tut2:"Your monsters live in the Den. Make cards and battle with them!",tut3:"Grown-ups: settings, time limits and privacy are behind the gear.",
mystery:"Scanning...",gotClue:"A clue! {c}",nothing:"Nothing here...",caseSolved:"Case solved! Your clues led to {m}!",caseNew:"Mystery case: find 3 clues!",clueN:"Clues: {n} of 3",round:"Hunt round {n}",roundDone:"Round {n} complete! Super hunting!",levelUp:"Level up! You are level {n}!",newRank:"New rank: {r}!",level:"Level {n}",xpTo:"{x} XP to next level",
cl_footprint:"A giant muddy footprint!",cl_feather:"A sparkly purple feather!",cl_slime:"A blob of glowing slime!",cl_map:"A torn piece of treasure map!",cl_key:"A tiny golden key!",cl_crumbs:"A trail of cookie crumbs!",cl_fur:"A tuft of fluffy blue fur!",
no0:"Just a very shy sock. Here's a star crumb!",no1:"Bloo sniffed it. Smells like... nothing! Have a star crumb.",no2:"Empty! But a ladybug says hi.",no3:"Nope! That one is just sleeping. Try something else!",no4:"Zero monsters. One hundred percent awesome thing, though!",no5:"Hmm, the scanner sneezed. Try again!",
needDoubles:"Trade your doubles! Find the same monster twice first.",starter:"Starter card",
permCam:"The camera helps you scan things. Pictures stay on this phone.",permMic:"The microphone lets you record silly voices. Recordings stay on this phone.",allow:"Allow",notNow:"Not now",
notify:"Reminders",notifyDesc:"Gentle reminders for daily hunts and breaks. They never show ads.",sfx:"Sound effects",volume:"Volume",access:"Accessibility",bigText:"Bigger text",contrast:"Extra contrast",installApp:"Install the app",installIOS:"On iPhone or iPad: tap Share, then Add to Home Screen.",
backup:"Backup and restore",backupDesc:"Saves happen on this device automatically. Make a backup code to move progress to a new device.",copyCode:"Copy backup code",saveFile:"Save backup file",restoreT:"Restore",pasteCode:"Paste a backup code here",restored:"Progress restored!",badCode:"That code didn't work.",copied:"Copied!",
legal:"Privacy policy and terms",crashLog:"Problem log",noCrash:"No problems recorded.",deleteAll:"Delete all data on this device",deleted:"All data deleted.",storage:"Storage used: {k} KB",account:"Approved friends",noFriends:"No friends yet.",
about:"Blinkabloo prototype. No analytics, no ads, no tracking.",renameDeck:"Deck names"};
const t=(k,v)=>{let s=(I18N[LANG]&&I18N[LANG][k])??I18N.en[k]??EXTRA[k]??k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const cword=i=>t('c'+i);

/* ---------- icons ---------- */
const IC={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',speak:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',camera:'<path d="M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',cards:'<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M5 6.5L4 7a2 2 0 0 0-1 2.3l3 10.5a2 2 0 0 0 2.4 1.4L14 19"/>',book:'<path d="M12 6c-2-1.5-5-2-9-2v15c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v15"/>',music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="16" cy="16" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="16" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="16" r="1.3" fill="currentColor"/>',check:'<path d="M4 12.5l5 5L20 6.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',print:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',save:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',play:'<path d="M7 4l13 8-13 8z"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',star:'<path d="M12 2.5l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17.4l-6.1 3.5 1.5-6.8L2.2 9.5l6.9-.7z"/>',flame:'<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4.3 3 7 7 7z"/>',trophy:'<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4a4 4 0 0 0 4 5M16 6h4a4 4 0 0 1-4 5M12 14v4M8 21h8M9 18h6"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',again:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',monster:'<path d="M5 20V11a7 7 0 0 1 14 0v9l-2.5-2-2.3 2-2.2-2-2.2 2-2.3-2z"/><circle cx="9.5" cy="11" r="1.3" fill="currentColor"/><circle cx="14.5" cy="11" r="1.3" fill="currentColor"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.5.5 4 2.5 4 6"/>',sword:'<path d="M14 4h6v6L9 21l-6-6zM5 13l6 6M3 21l3-3"/>',swap:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',ban:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',gift:'<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18M12 9c-2-5-7-4-5-1M12 9c2-5 7-4 5-1"/>',sticker:'<path d="M4 4h16v10l-6 6H4z"/><path d="M14 20v-6h6"/>',wifi:'<path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
const shp=(b,s=24,f)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="${D.SH[D.BUCKETS[b][2]]}" fill="${f||D.BUCKETS[b][1]}" stroke="#fff6" stroke-width="1"/></svg>`;
const b9=q=>q===9?'#e8eefc':'#0b1230';
const stk=(k,s=40)=>`<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${D.STK[k]}</svg>`;

/* ---------- voice + captions ---------- */
let tts=null,dl=null,capT;
function caption(text){if(!M.settings.captions)return;const c=$('#cap');c.innerHTML=ic('speak')+'<span></span>';c.lastChild.textContent=text;c.classList.add('on');clearTimeout(capT);capT=setTimeout(()=>c.classList.remove('on'),Math.max(3200,text.length*75))}
function synth(text){try{const ss=window.speechSynthesis;if(!ss)return;ss.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=VLANG[LANG]||LANG;const v=ss.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith(LANG));if(v)u.voice=v;u.rate=.95*M.settings.rate;u.pitch=1.2;ss.speak(u)}catch(e){}}
function say(text){caption(text);if(!M.settings.voice)return;if(tts){tts.speak(text,{voice:'airy',rate:M.settings.rate,language:LANG}).catch(e=>{const c=e&&e.code;if(['not_granted','unavailable','capability_disabled','capability_removed','unsupported'].includes(c)){tts=null;synth(text)}});return}synth(text)}
function toast(html,ms=2600){const d=document.createElement('div');d.className='toast';d.innerHTML=html;document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}
try{if(window.claude&&window.claude.use){window.claude.use('tts').then(x=>{if(x)tts=x}).catch(()=>{});window.claude.use('downloads').then(x=>{dl=x}).catch(()=>{})}}catch(e){}

/* ---------- audio engine: every sound is synthesized ---------- */
let AC,MG;
const ac=()=>{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC};
const master=()=>{const c=ac();if(!MG){MG=c.createGain();MG.connect(c.destination)}MG.gain.value=M.settings.vol;return MG};
function tone(type,f0,f1,dur,vol=.4,when=0,lp=0){const c=ac();if(!c)return null;const t0=c.currentTime+when,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);let n=o;if(lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);n=f}n.connect(g).connect(master());o.start(t0);o.stop(t0+dur+.05);return o}
function noise(dur,ft,f0,f1,vol=.5,when=0,q=1){const c=ac();if(!c)return;const t0=c.currentTime+when,len=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+dur);const g=c.createGain();g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f).connect(g).connect(master());s.start(t0)}
function lfo(o,rate,depth,dur){const c=ac();if(!o||!c)return;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=rate;lg.gain.value=depth;l.connect(lg).connect(o.frequency);l.start();l.stop(c.currentTime+dur)}
const SFX={boing(){lfo(tone('sine',420,110,.7,.5),18,40,.75)},splash(){noise(.8,'bandpass',2500,300,.7,0,.8);noise(.4,'highpass',4000,6000,.3,.05)},clap(){for(let i=0;i<26;i++)noise(.08,'bandpass',1800,1200,.5,Math.random()*1.6,1.2)},burp(){lfo(tone('sawtooth',95,70,.7,.5,0,600),9,15,.7)},whoosh(){noise(1,'bandpass',300,3000,.6,0,2)},zap(){tone('square',1400,90,.35,.25)},drum(){tone('sine',160,45,.4,.9);noise(.08,'highpass',3000,2000,.3)},slide(){tone('sine',380,1500,.8,.4)},pop(){tone('sine',900,180,.08,.6)},honk(){tone('sawtooth',220,200,.45,.25,0,900);tone('sawtooth',277,260,.45,.25,0,900)},toot(){lfo(tone('sawtooth',95,60,.8,.5,0,380),23,25,.85)},ding(){tone('sine',1320,1310,1.4,.35);tone('sine',2640,2630,.9,.12)}};
const UI={
 tap(){tone('sine',660,990,.06,.12)},
 nav(){noise(.25,'bandpass',600,2400,.18,0,2);tone('triangle',520,780,.12,.15,.08)},
 home(){tone('triangle',780,520,.12,.15)},
 star(){tone('sine',1568,1568,.12,.18);tone('sine',2093,2093,.2,.15,.08)},
 fanfare(){[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,.25,.3,i*.11))},
 reveal(){[392,523,659,784,1047,1319].forEach((f,i)=>tone('square',f,f,.09,.08,i*.06,2400));noise(.6,'highpass',5000,9000,.15,.35)},
 level(){for(let i=0;i<14;i++)tone('sine',180,160,.05,.25,i*.045);[523,659,784,1047,1319].forEach((f,i)=>tone('triangle',f,f*1.01,.3,.3,.7+i*.1));noise(.8,'highpass',6000,9000,.15,1.1)},
 dud(){[392,370,349].forEach((f,i)=>tone('sawtooth',f,f*.97,.32,.18,i*.34,900));lfo(tone('sawtooth',330,300,.9,.2,1.02,900),6,10,2)},
 clue(){tone('sawtooth',196,196,.25,.2,0,700);tone('sawtooth',185,185,.25,.2,.3,700);tone('sawtooth',156,150,.7,.25,.6,700);[1568,2093,2637].forEach((f,i)=>tone('sine',f,f,.25,.06,.7+i*.08))},
 trade(){noise(.35,'bandpass',500,3000,.25,0,2);tone('sine',988,988,.15,.2,.3);tone('sine',1319,1319,.25,.2,.45)},
 buzz(){tone('square',140,120,.3,.12,0,800)},
 beep(i){tone('square',500+i*140,500+i*140,.07,.08,0,2000)},
 wobble(){tone('sine',300,500,.12,.2);tone('sine',500,300,.12,.2,.13)},
 crack(){noise(.15,'highpass',2000,4000,.4)},
 giggle(){[0,1,2,3].forEach(i=>tone('sine',700+i*60,900+i*60,.08,.15,i*.1))},
 dice(){for(let i=0;i<6;i++)noise(.04,'bandpass',2500,1800,.3,i*.07,3)}
};
const sfxOn=()=>M.settings.sfx&&M.settings.vol>0;
const play=(n,...a)=>{if(sfxOn())try{(UI[n]||SFX[n])(...a)}catch(e){}};
document.addEventListener('pointerdown',e=>{ac();const b=e.target.closest('button');if(b&&!b.dataset.nosfx)play('tap')},true);

/* ---------- holidays ---------- */
let PREVIEW=null;
const holEnabled=k=>{const v=M.settings.hols[k];if(v===true||v===false)return v;const r=D.HOLS[k].regions;return r==='*'||!REG||r.includes(REG)};
const activeHol=()=>{if(PREVIEW)return PREVIEW==='none'?null:PREVIEW;const now=new Date();for(const k in D.HOLS)if(holEnabled(k)&&D.HOLS[k].on(now))return k;return null};
function applyTheme(){const h=activeHol();document.documentElement.dataset.hol=h||'';const deco=$('#deco');deco.innerHTML='';if(h&&!calm()){const k=D.HOLS[h].deco==='snow'?'snow':D.HOLS[h].deco;for(let i=0;i<14;i++){const s=20+ri(22);deco.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="left:${ri(100)}vw;animation-duration:${14+ri(14)}s;animation-delay:-${ri(20)}s">${D.STK[k]}</svg>`)}}}
const calm=()=>M.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- XP, levels, ranks, badges ---------- */
const level=xp=>Math.floor(Math.sqrt((xp||0)/25))+1,xpFor=l=>25*(l-1)*(l-1);
const rankOf=l=>{let r=D.RANKS[0][1];for(const [lv,n] of D.RANKS)if(l>=lv)r=n;return r};
const nFound=()=>Object.keys(S.found).length;
const queue=[];
const whenFree=fn=>{if($('#ov').hidden)fn();else queue.push(fn)};
function addXP(n){const a=level(S.xp);S.xp+=n;const b=level(S.xp);updatePills();if(b>a){const r0=rankOf(a),r1=rankOf(b);whenFree(()=>levelUp(b,r1!==r0?r1:null))}save()}
function addStars(n){S.stars+=n;updatePills();save()}
function levelUp(l,rank){play('level');confetti();modal(`<div class="mbox"><svg viewBox="0 0 200 200" width="190" height="190" aria-hidden="true"><g class="bob"><path d="M100 10l26 58 64 6-48 42 14 62-56-32-56 32 14-62L10 74l64-6z" fill="#ffd23f" stroke="#c99a00" stroke-width="6" stroke-linejoin="round"/><text x="100" y="128" text-anchor="middle" font-size="64" font-weight="800" fill="#1a1030" font-family="Baloo 2,sans-serif">${l}</text></g></svg><div class="nm">${esc(t('levelUp',{n:l}))}</div>${rank?`<div class="endbadge">${ic('trophy')} ${esc(t('newRank',{r:rank}))}</div>`:''}<div class="btns"><button class="go" data-close>${ic('check')} ${esc(t('ok'))}</button></div></div>`);say(t('levelUp',{n:l})+(rank?' '+t('newRank',{r:rank}):''))}
const BADGES=[['first','First find',()=>nFound()>=1],['five','Monster pal',()=>nFound()>=5],['ten','Monster pro',()=>nFound()>=10],['all','Full den',()=>D.MONS.slice(0,D.BASE).every(m=>S.found[m.id])],['colors','Rainbow hunter',()=>S.colors.length>=6],['quest','Color quest',()=>S.quests>=1],['card','Card artist',()=>S.cardsMade>=1],['cards5','Card collector',()=>S.cardsMade>=5],['story','Storyteller',()=>S.endings.length>=1],['chaos','Chaos champion',()=>S.endings.length>=6],['noise','Noise maker',()=>S.sounds>=25],['voice','Voice wizard',()=>S.fx.length>=6],['detective','Detective',()=>S.cases>=1],['round3','Round runner',()=>S.round.n>=4],['battle','Battle buddy',()=>S.wins>=1],['trade','Fair trader',()=>S.trades>=1],['holiday','Holiday hero',()=>S.holUnlocked.length>=1],['night','Night owl',()=>!!S.found[27]],['streak3','Three days in a row',()=>S.streak.count>=3],['streak7','Super streak',()=>S.streak.count>=7],['lvl5','Level 5',()=>level(S.xp)>=5],['lvl10','Level 10',()=>level(S.xp)>=10]];
function checkBadges(){const got=BADGES.filter(b=>!S.badges.includes(b[0])&&b[2]());if(!got.length)return;got.forEach(b=>S.badges.push(b[0]));addStars(3*got.length);addXP(10*got.length);setTimeout(()=>{toast(ic('trophy')+' '+esc(t('newBadge'))+' '+got.map(b=>esc(b[1])).join(', '));play('star')},1200)}
function updatePills(){$('#starPill').innerHTML=ic('star')+'<b>'+S.stars+'</b><span class="sr">stars</span>';$('#strPill').innerHTML=ic('flame')+'<b>'+S.streak.count+'</b><span class="sr">day streak</span>'}

/* ---------- modal + effects ---------- */
function modal(html){const o=$('#ov');o.innerHTML=html;o.hidden=false;const f=o.querySelector('button');if(f)f.focus({preventScroll:true})}
function closeModal(){const o=$('#ov');o.hidden=true;o.innerHTML='';const f=queue.shift();if(f)setTimeout(f,300)}
$('#ov').addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#ov').hidden&&!$('#ov .gate'))closeModal()});
function burst(x,y,n=14,cols=['#5fd4ff','#ffd23f','#ff7ac6','#ffffff','#4cd37b']){if(calm())return;for(let i=0;i<n;i++){const d=document.createElement('i');d.className='spark';const a=Math.random()*6.28,r=50+Math.random()*90;d.style.cssText=`left:${x-5}px;top:${y-5}px;--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r}px;--pc:${rnd(cols)}`;document.body.appendChild(d);setTimeout(()=>d.remove(),950)}}
function confetti(){if(calm())return;const L=$('#fx'),cols=['#3d8bff','#5fd4ff','#ffd23f','#ff7ac6','#4cd37b'];for(let i=0;i<46;i++){const d=document.createElement('i');d.style.left=Math.random()*100+'vw';d.style.background=rnd(cols);d.style.animationDelay=Math.random()*.4+'s';d.style.setProperty('--r',(Math.random()*720-360)+'deg');L.appendChild(d);setTimeout(()=>d.remove(),2400)}}

/* ---------- parent gate (adult-level maths) ---------- */
function gate(then){const a=6+ri(4),b=12+ri(8),ans=a*b;let typed='',tries=0;
 modal(`<div class="mbox gate"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><h2 style="justify-content:center">${ic('lock')} ${esc(t('grownups'))}</h2><p>${esc(t('gateQ'))}</p><div class="q">${a} × ${b} = <b id="gAns">?</b></div><div class="kp">${[1,2,3,4,5,6,7,8,9,'C',0,'OK'].map(k=>`<button class="key" data-k="${k}">${k==='OK'?ic('check'):k}</button>`).join('')}</div></div>`);
 say(t('gateKid'));
 $('#ov .kp').addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(!k)return;const v=k.dataset.k;if(v==='C')typed='';else if(v==='OK'){if(+typed===ans){closeModal();then();return}else{tries++;typed='';play('buzz');const q=$('#ov .q');q.classList.remove('shake');void q.offsetWidth;q.classList.add('shake');if(tries>=3){closeModal()}}}else if(typed.length<4)typed+=v;$('#gAns').textContent=typed||'?'});
}

document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.go,.tile,.shutter,.pad,.vb,.blooBtn');if(b)burst(e.clientX,e.clientY,b.classList.contains('shutter')?18:8)},{passive:true});
/* ---------- navigation ---------- */
const TITLES={home:['monster','Blinkabloo'],scan:['camera','nav_scan'],den:['grid','nav_den'],cards:['cards','nav_cards'],story:['book','nav_story'],sound:['music','nav_sound'],badges:['trophy','nav_badges'],friends:['users','nav_friends'],battle:['sword','nav_battle'],parent:['shield','nav_parent']};
const INTRO={scan:'introScan',den:'introDen',cards:'introCards',story:'introStory',sound:'introSound',badges:'introBadges',friends:'introFriends',battle:'introBattle',parent:'introParent'};
let cur='home',replayText='';
function go(name,opt={}){if(cur==='scan'&&name!=='scan')stopCam();if(cur==='sound'&&name!=='sound')stopAudio();
 $$('.screen').forEach(s=>s.classList.toggle('on',s.id==='s-'+name));cur=name;
 const [i,k]=TITLES[name];if(name==='home')$('#brand').innerHTML='';else{$('#brand').innerHTML=ic(i)+'<span></span>';$('#brand span').textContent=t(k)}
 $('#homeBtn').style.visibility=name==='home'?'hidden':'visible';window.scrollTo(0,0);
 play(name==='home'?'home':'nav');
 const R={home:renderHome,scan:renderScan,den:renderDen,cards:renderCards,story:renderStory,sound:renderSound,badges:renderBadges,friends:renderFriends,battle:renderBattle,parent:renderParent}[name];R(opt);
 if(INTRO[name]&&!opt.quiet){replayText=t(INTRO[name]);if(name!=='story')say(replayText)}
}
$('#homeBtn').innerHTML=ic('home');$('#replay').innerHTML=ic('speak');
$('#homeBtn').onclick=()=>go('home');
$('#replay').onclick=()=>say(replayText||t('hiAnon'));

/* ---------- daily quest ---------- */
const questColor=()=>{const s=today();let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;const Q=[0,1,2,3,4,5,6,7,10];return Q[h%Q.length]};
const holKey=h=>h+new Date().getFullYear();
const colorList=arr=>{const w=arr.map(cword);return w.length>1?w.slice(0,-1).join(', ')+' '+t('and')+' '+w[w.length-1]:w[0]};

/* ---------- HOME ---------- */
function renderHome(){const h=activeHol(),q=questColor(),done=S.quest.date===today()&&S.quest.done;
 const lv=level(S.xp),nx=xpFor(lv+1),pc=Math.round((S.xp-xpFor(lv))/(nx-xpFor(lv))*100);
 let hb='';if(h){const hq=D.HOLS[h];const got=S.holQuest.key===holKey(h)?S.holQuest.got:[];hb=`<button class="holban" id="holBtn">${stk(D.STK_HOL[h][0])}<span>${esc(t('holHere',{h:t('h_'+h)}))}<br><small style="color:var(--mute)">${esc(t('holQuest',{h:t('h_'+h),c:colorList(hq.colors)}))}</small></span><span style="margin-inline-start:auto;display:flex;gap:4px">${hq.colors.map(c=>`<span class="sw" style="background:${D.BUCKETS[c][1]};width:30px;height:30px;opacity:${got.includes(c)?1:.35}">${got.includes(c)?'<svg viewBox="0 0 24 24" class="i" style="width:18px;height:18px;stroke:#0b1230"><path d="M4 12.5l5 5L20 6.5"/></svg>':''}</span>`).join('')}</span></button>`}
 $('#s-home').innerHTML=`<div class="hero"><button class="blooBtn" id="bloo" aria-label="Bloo">${D.blooSVG(h)}</button><div class="hello"><h1 class="sr">Blinkabloo</h1>${D.logoSVG('logo hlogo')}<p id="hi"></p>${hb}
 <button class="quest ${done?'done':''}" id="questBtn"><span class="sw" style="background:${D.BUCKETS[q][1]}">${shp(q,24,b9(q))}</span><span>${esc(done?t('questDone'):t('quest',{c:cword(q)}))}</span></button>
 <div class="panel" style="margin:10px 0 0;padding:10px 14px;display:flex;align-items:center;gap:12px"><span class="pill" style="min-height:44px">${ic('star')} ${esc(t('level',{n:lv}))}</span><div style="flex:1"><div style="font-weight:800">${esc(rankOf(lv))}</div><div style="height:12px;border-radius:9px;background:var(--bg2);overflow:hidden"><div style="height:100%;width:${pc}%;background:linear-gradient(90deg,var(--blue),var(--cyan))"></div></div></div></div></div></div>
 <div class="tiles">${[['scan','camera','#3d8bff'],['cards','cards','#5fd4ff'],['story','book','#9b8bff'],['sound','music','#ffd23f']].map(([k,i,c])=>`<button class="tile" data-go="${k}" style="--c:${c}"><span class="tic">${ic(i)}</span><span>${esc(t('nav_'+k))}</span></button>`).join('')}</div>
 <div class="row3">${[['den','grid'],['battle','sword'],['friends','users'],['badges','trophy']].map(([k,i])=>`<button class="wide" data-go="${k}">${ic(i)}<span>${esc(t('nav_'+k))}</span></button>`).join('')}<button class="ib gear" id="gearBtn" aria-label="${esc(t('nav_parent'))}">${ic('gear')}</button></div>`;
 $('#hi').textContent=S.name?t('hi',{n:S.name}):t('hiAnon');replayText=$('#hi').textContent;
 $$('#s-home [data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 $('#gearBtn').onclick=()=>gate(()=>go('parent'));
 $('#bloo').onclick=()=>{play('giggle');const b=$('#bloo svg');b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig');setTimeout(()=>b.classList.remove('wig'),900);say(rnd([t('hiAnon'),t('tagline'),t('quest',{c:cword(questColor())})]))};
 $('#questBtn').onclick=()=>{say(done?t('questDone'):t('quest',{c:cword(q)}));if(!done)setTimeout(()=>go('scan',{quiet:1}),900)};
 if($('#holBtn'))$('#holBtn').onclick=()=>{say(t('holHere',{h:t('h_'+h)})+' '+t('holQuest',{h:t('h_'+h),c:colorList(D.HOLS[h].colors)}));setTimeout(()=>go('scan',{quiet:1}),1500)};
}

/* ---------- SCANNER ---------- */
let stream=null,lastScan=null;
const inFrame=(()=>{try{return window.self!==window.top}catch(e){return true}})();
const canLive=k=>{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return false;const fp=document.permissionsPolicy||document.featurePolicy;if(fp&&fp.allowsFeature)return fp.allowsFeature(k);return !inFrame};
async function startCam(){if(!canLive('camera'))return;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}},audio:false});const v=$('#vid');if(!v||cur!=='scan'){stopCam();return}v.srcObject=stream;await v.play();$('#vfidle').hidden=true;$('#vf').classList.add('live')}catch(e){stream=null}}
function stopCam(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
/* on-device object recognition: MobileNet v2 runs in the browser, photos never leave the device */
const AI={state:'idle',model:null,p:null,pct:0};
EXTRA.aiLoading="Smart scanner loading {p}%";EXTRA.aiRetry="Colour scanner (tap to retry)";EXTRA.tapCam="Tap the big camera button to snap a photo!";EXTRA.aiReady="Smart scanner ready";EXTRA.aiOff="Colour scanner";EXTRA.aiSee="I see: {x}";EXTRA.smartScan="Smart scanner";EXTRA.smartDesc="Recognises everyday things (spoons, shoes, plants, toys) right on this device. Downloads about 15 MB once. Photos are never uploaded.";EXTRA.takePic="Take a photo";EXTRA.fromPhotos="Choose from photos";EXTRA.badPhoto="That photo type can't be opened here. Try the camera button.";
EXTRA.animal="That's a real animal friend! We don't catch real animals. Give them a gentle wave!";
const CAT_T={food:"Something yummy!",kitchen:"Ooh, something from the kitchen!",clothes:"Clothes! Monsters love to hide in clothes.",toy:"A toy! Toys are monster magnets.",tech:"Beep boop, a gadget!",home:"Something from around the house!",water:"Splish splash, something watery!",plant:"Something green and growing!",book:"Books are full of clues!",music:"Something musical!",outside:"Something from outside! Stay safe near roads.",animal:"An animal!"};
const CATS=[['animal',null,/\b(dog|terrier|retriever|spaniel|poodle|hound|collie|shepherd|pug|chihuahua|corgi|cat|tabby|kitten|lynx|bird|parrot|macaw|cock|hen|duck|goose|goldfish|rabbit|hare|hamster|guinea pig|horse|ox|ram|goat|lizard|gecko|turtle|frog|snake|butterfly|bee|ant|spider|beetle|ladybug|snail|squirrel|monkey|lion|tiger|bear|panda|elephant|zebra|giraffe)\b/],
['food',[7,4,3,13],/\b(banana|orange|lemon|strawberry|pineapple|granny smith|pomegranate|fig|pizza|ice cream|ice lolly|bagel|pretzel|cucumber|broccoli|cauliflower|zucchini|squash|mushroom|bell pepper|cabbage|burrito|hotdog|cheeseburger|meat loaf|french loaf|dough|trifle|chocolate|candy|confectionery|guacamole|potpie|carbonara|corn|custard apple|jackfruit)\b/],
['kitchen',[17,1],/\b(wooden spoon|spoon|ladle|spatula|frying pan|wok|caldron|teapot|coffeepot|coffee mug|cup|measuring cup|mixing bowl|soup bowl|strainer|can opener|corkscrew|toaster|microwave|refrigerator|dishwasher|stove|plate rack|water bottle|pop bottle|beer bottle|wine bottle|water jug|pitcher|saltshaker|tray|plate|dining table|espresso|eggnog)\b/],
['clothes',[13,18],/\b(military uniform|suit|windsor tie|lab coat|running shoe|shoe|sandal|boot|clog|loafer|sock|jersey|sweatshirt|cardigan|jean|trench coat|kimono|pajama|bonnet|cowboy hat|sombrero|mitten|glove|bow tie|apron|swimming trunks|miniskirt|backpack|purse|wallet|wool|velvet|poncho|stole)\b/],
['toy',[12,5,8],/\b(teddy|toyshop|ball|balloon|jigsaw|yo-yo|kite|pinwheel|top|doll|rubber eraser|piggy bank|puck|rugby|soccer|tennis|ping-pong|golf ball|whistle|lego)\b/],
['tech',[5,16],/\b(laptop|notebook|desktop computer|computer keyboard|mouse|remote control|cellular telephone|dial telephone|television|monitor|screen|ipod|joystick|loudspeaker|radio|reflex camera|printer|switch|modem|hard disc|digital clock|digital watch|calculator)\b/],
['home',[18,20],/\b(folding chair|rocking chair|chair|studio couch|couch|desk|bookcase|wardrobe|chiffonier|table lamp|lampshade|quilt|pillow|window shade|shower curtain|sliding door|doormat|prayer rug|wall clock|vase|candle|cradle|crib|four-poster|radiator|electric fan|toilet seat|plunger|bath towel|broom|bucket|basket|hamper|umbrella|key|padlock|envelope)\b/],
['water',[8,9],/\b(bathtub|tub|washbasin|soap dispenser|lotion|bubble|fountain|lakeside|seashore|sandbar|swimming|pool|water tower|dam|boathouse)\b/],
['plant',[6,7,21],/\b(daisy|pot|flowerpot|acorn|buckeye|hip|rapeseed|ear|cardoon|yellow lady's slipper|valley|alp|cliff|greenhouse|hay|lawn|vine|tree|leaf|garden|cactus)\b/],
['book',null,/\b(book jacket|comic book|notebook|menu|binder|crossword|packet|carton|library|bookshop)\b/],
['music',[16,1],/\b(acoustic guitar|electric guitar|grand piano|upright|drum|violin|cello|banjo|harmonica|flute|trumpet|cornet|sax|accordion|maraca|xylophone|marimba|chime|gong|maraca)\b/],
['outside',[16,21],/\b(car|convertible|cab|minivan|jeep|bus|bicycle|tricycle|scooter|moped|traffic light|street sign|parking meter|fence|picket fence|mailbox|park bench|swing|lawn mower|ashcan|barrow|go-kart)\b/]];
const AI_DB='indexeddb://bb-scan-q1';
function aiLoad(){if(AI.p)return AI.p;if(M.settings.smartScan===false){AI.state='off';aiBadge();return Promise.resolve(null)}AI.state='loading';AI.pct=0;aiBadge();
 let last=Date.now(),lastPct=-1;const dog=setInterval(()=>{if(AI.state!=='loading'){clearInterval(dog);return}if(AI.pct!==lastPct){lastPct=AI.pct;last=Date.now()}else if(Date.now()-last>45000){clearInterval(dog);AI.state='failed';AI.p=null;logErr('smart scanner stalled at '+AI.pct+'%');aiBadge()}},1000);
 const step=p=>{AI.pct=Math.max(AI.pct,Math.round(p));aiBadge()};
 const p=(async()=>{if(!window.tf){await loadScript('tf.min.js')}step(15);await tf.ready();step(18);
  if(!window.IMAGENET)await loadScript('labels.js');step(20);
  let model=null;try{model=await tf.loadGraphModel(AI_DB)}catch(e){}
  if(!model){if(!window.__BBMJ)await loadScript('model/topology.js');step(24);const mj=window.__BBMJ;
   let b64=null;try{const r=await fetch('model/wq.js');if(!r.ok)throw 0;const tot=+r.headers.get('content-length')||4.7e6;if(r.body&&r.body.getReader){const rd=r.body.getReader(),ch=[];let got=0;for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;step(24+70*Math.min(1,got/tot))}const all=new Uint8Array(got);let o=0;for(const c of ch){all.set(c,o);o+=c.length}b64=new TextDecoder().decode(all)}else b64=await r.text();b64=b64.slice(b64.indexOf('"')+1,b64.lastIndexOf('"'))}catch(e){b64=null}
   if(!b64){await loadScript('model/wq.js');b64=window.__BBWQ;window.__BBWQ=null}step(95);
   const bs=atob(b64);b64=null;const u=new Uint8Array(bs.length);for(let j=0;j<bs.length;j++)u[j]=bs.charCodeAt(j);
   model=await tf.loadGraphModel(tf.io.fromMemory({modelTopology:mj.modelTopology,weightSpecs:mj.weightsManifest.flatMap(g=>g.weights),weightData:u.buffer}));
   try{await model.save(AI_DB)}catch(e){}}
  AI.model=model;const w=tf.zeros([1,224,224,3]);const o=AI.model.predict(w);await o.data();o.dispose();w.dispose();clearInterval(dog);AI.pct=100;AI.state='ready';aiBadge();return AI.model})().catch(e=>{clearInterval(dog);AI.state='failed';AI.p=null;logErr('smart scanner '+(e&&e.message||e));aiBadge();return null});
 AI.p=p;return p}
function aiBadge(){const b=$('#aiBadge');if(!b)return;b.className='aib '+AI.state;b.innerHTML=AI.state==='ready'?`<i></i>${esc(t('aiReady'))}`:AI.state==='loading'?`<span><i></i>${esc(t('aiLoading',{p:AI.pct}))}</span><b class="bar"><b style="width:${AI.pct}%"></b></b>`:AI.state==='failed'?`<span><i></i>${esc(t('aiRetry'))}</span>`:`<i></i>${esc(t('aiOff'))}`;b.onclick=AI.state==='failed'?e=>{e.stopPropagation();aiLoad()}:null}
async function classify(src,w,h){if(AI.state==='off')return null;if(AI.state!=='ready'){aiLoad();await new Promise(r=>setTimeout(r,AI.pct>=90?2500:300));if(AI.state!=='ready')return null}
 try{const c=document.createElement('canvas');c.width=c.height=224;const s=Math.min(w,h)*.85;c.getContext('2d').drawImage(src,(w-s)/2,(h-s)/2,s,s,0,0,224,224);
  const out=tf.tidy(()=>{const x=tf.browser.fromPixels(c).toFloat().div(127.5).sub(1).expandDims(0);return tf.softmax(tf.slice(AI.model.predict(x),[0,1],[-1,1000]))});const probs=await out.data();out.dispose();
  const top=[...probs].map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]).slice(0,5).map(([p,i])=>({p,label:IMAGENET[i]}));
  const score={};for(const {p,label} of top){const l=label.toLowerCase();for(const [k,,re] of CATS)if(re.test(l)){score[k]=(score[k]||0)+p;break}}
  let cat=null,best=0;for(const k in score)if(score[k]>best){best=score[k];cat=k}
  return {top,cat:best>=.18?cat:null,label:top[0].label.split(',')[0],p:top[0].p}}catch(e){logErr('classify '+e);return null}}
function renderScan(){const q=questColor(),r=S.round;
 $('#s-scan').innerHTML=`<div class="vf" id="vf"><video id="vid" playsinline muted poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></video><div class="vfidle" id="vfidle" role="button">${D.blooSVG(activeHol())}<span>${esc(t('tapCam'))}</span></div><div class="ar"><div class="ring r1"></div><div class="ring r2"></div><div class="grid"></div><div class="reticle"></div></div><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><div class="beam"></div><div class="aib" id="aiBadge"></div></div>
 <div class="btns" style="justify-content:center;margin-top:12px"><span class="pill">${ic('again')} ${esc(t('round',{n:r.n}))} <span style="display:inline-flex;gap:4px;margin-inline-start:6px">${[0,1,2,3,4].map(i=>`<span style="width:14px;height:14px;border-radius:50%;background:${i<r.scans?'var(--cyan)':'#2a3670'}"></span>`).join('')}</span></span><span class="pill">${ic('search')} ${esc(t('clueN',{n:S.clues.length}))}</span><span class="pill"><span class="sw" style="width:28px;height:28px;background:${D.BUCKETS[q][1]}">${shp(q,18,b9(q))}</span></span></div>
 <div class="shutterRow"><button class="ib big2" id="fromPhotos" aria-label="${esc(t('fromPhotos'))}">${ic('photo')}</button><button id="shutter" class="shutter" aria-label="${esc(t('takePic'))}">${ic('camera')}</button><button class="ib big2" id="toDen" aria-label="${esc(t('nav_den'))}">${ic('grid')}</button></div>
 <p class="note">${ic('shield')}<span>${esc(t('photosLocal'))}</span></p>`;
 $('#shutter').onclick=shoot;$('#vfidle').onclick=shoot;$('#toDen').onclick=()=>go('den');$('#fromPhotos').onclick=()=>openPicker(false,scanFile);
 const today_=today();if(M.settings.safety&&S.safetyDay!==today_){S.safetyDay=today_;save();setTimeout(()=>{modal(`<div class="mbox"><svg viewBox="0 0 120 100" width="180" aria-hidden="true"><circle cx="40" cy="24" r="14" fill="#f1c27d"/><rect x="26" y="40" width="28" height="44" rx="12" fill="#3d8bff"/><circle cx="84" cy="44" r="10" fill="#e0a878"/><rect x="74" y="56" width="20" height="30" rx="9" fill="#ffd23f"/><path d="M54 58q10 4 20 2" stroke="#f1c27d" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M8 90h104" stroke="#4cd37b" stroke-width="6" stroke-linecap="round"/></svg><p class="ptext">${esc(t('safety'))}</p><div class="btns"><button class="go" data-close>${ic('check')} ${esc(t('ok'))}</button></div></div>`);say(t('safety'))},400)}
 aiBadge();aiLoad();startCam();
}
/* open the phone camera or photo picker. A fresh input every time avoids WebViews that ignore a reused one.
   If nothing opens within a moment (some in-app viewers block pickers), show a friendly help card. */
function openPicker(cam,onFile){const i=document.createElement('input');i.type='file';i.accept='image/*';if(cam)i.setAttribute('capture','environment');i.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.appendChild(i);
 let opened=false;const mark=()=>{opened=true};window.addEventListener('blur',mark,{once:true});document.addEventListener('visibilitychange',mark,{once:true});
 i.onchange=()=>{opened=true;const f=i.files&&i.files[0];i.remove();if(pickerHelp.on){pickerHelp.on=0;closeModal()}if(f)onFile(f)};i.addEventListener('cancel',()=>{opened=true;i.remove()});
 try{i.click()}catch(e){}
 setTimeout(()=>{window.removeEventListener('blur',mark);if(!opened&&document.visibilityState==='visible'&&document.hasFocus())pickerHelp(cam,onFile)},1600)}
function pickerHelp(cam,onFile){pickerHelp.on=1;play('buzz');modal(`<div class="mbox"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><div style="width:120px;margin:0 auto">${D.blooSVG(activeHol())}</div><p class="ptext">${esc(t('camBlocked'))}</p><div class="btns"><button class="go" id="phTry">${ic('camera')} ${esc(t('tryAgain'))}</button><button class="tb" id="phPick">${ic('photo')}</button></div></div>`);say(t('camBlocked'));
 $('#phTry').onclick=()=>{pickerHelp.on=0;closeModal();openPicker(cam,onFile)};$('#phPick').onclick=()=>{pickerHelp.on=0;closeModal();openPicker(false,onFile)}}
EXTRA.camBlocked="The camera didn't open. Try again, or pick a photo instead. If nothing works, close Blinkabloo and open it again.";EXTRA.tryAgain="Try again";
/* must run inside the tap itself: browsers only open the camera from a direct tap */
function shoot(){const v=$('#vid');if(stream&&v&&v.videoWidth){const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0,c.width,c.height);scanImage(c,c.width,c.height);return}openPicker(true,scanFile)}
async function fileToImage(f){if(window.createImageBitmap){try{return await createImageBitmap(f,{imageOrientation:'from-image'})}catch(e){}}return await new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>res(im);im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('decode'))};im.src=u})}
const dims=im=>[im.naturalWidth||im.width,im.naturalHeight||im.height];
async function onScanFile(e){const f=e.target.files[0];e.target.value='';if(f)scanFile(f)}
async function scanFile(f){let im;try{im=await fileToImage(f)}catch(err){play('buzz');toast(esc(t('badPhoto')));say(t('badPhoto'));return}const [w,h]=dims(im);if(!w||!h){toast(esc(t('badPhoto')));return}scanImage(im,w,h)}
$('#fCam').onchange=onScanFile;$('#fPick').onchange=onScanFile;
async function scanImage(src,w,h){const tc=document.createElement('canvas'),s=Math.min(w,h);tc.width=tc.height=360;tc.getContext('2d').drawImage(src,(w-s)/2,(h-s)/2,s,s,0,0,360,360);const thumb=tc.toDataURL('image/jpeg',.8);
 modal(`<div class="mbox scanning"><div class="scanpic"><img src="${thumb}" alt=""><div class="ar on"><div class="ring r1"></div><div class="ring r2"></div><div class="grid"></div><div class="reticle"></div></div><div class="beam"></div><div class="tag" id="scanTag">${esc(t('mystery'))}</div></div><div class="nm" id="scanTxt">${esc(t('mystery'))}</div></div>`);
 let i=0;const beeps=setInterval(()=>{play('beep',i++%8)},170);const t0=Date.now();
 const res=analyze(tc,360,360);let ai=null;try{ai=await classify(src,w,h)}catch(e){}
 if(ai&&$('#scanTag')){$('#scanTag').textContent=t('aiSee',{x:ai.label})+' · '+Math.round(ai.p*100)+'%';$('#scanTag').classList.add('hit')}
 const wait=Math.max(0,1700-(Date.now()-t0));setTimeout(()=>{clearInterval(beeps);play('crack');decide(Object.assign(res,{ai,thumb}))},wait+(ai?700:0))}
function analyze(img,w,h){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',{willReadFrequently:true});const s=Math.min(w,h)*.6;x.drawImage(img,(w-s)/2,(h-s)/2,s,s,0,0,64,64);const d=x.getImageData(0,0,64,64).data,score=new Array(11).fill(0),L=new Float32Array(4096);let sat=0,br=0;
 for(let i=0;i<4096;i++){const r=d[i*4]/255,g=d[i*4+1]/255,b=d[i*4+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),v=mx,s2=mx?(mx-mn)/mx:0;L[i]=.3*r+.59*g+.11*b;sat+=s2;br+=v;let hh=0;if(mx!==mn){if(mx===r)hh=((g-b)/(mx-mn))%6;else if(mx===g)hh=(b-r)/(mx-mn)+2;else hh=(r-g)/(mx-mn)+4;hh*=60;if(hh<0)hh+=360}
  let k,wt=1;if(v<.2)k=9;else if(s2<.2)k=v>.72?7:8;else{wt=1+s2*v*3;if(hh>=15&&hh<45&&v<.62)k=10;else if(hh<15||hh>=345)k=0;else if(hh<40)k=1;else if(hh<70)k=2;else if(hh<165)k=3;else if(hh<255)k=4;else if(hh<290)k=5;else k=6}
  const px=i%64-32,py=(i>>6)-32;wt*=1.5-Math.hypot(px,py)/45;score[k]+=wt}
 let e=0;for(let y=0;y<63;y++)for(let x2=0;x2<63;x2++){const i=y*64+x2;e+=Math.abs(L[i]-L[i+1])+Math.abs(L[i]-L[i+64])}e/=63*63*2;
 return {bucket:score.indexOf(Math.max(...score)),tex:e>.045?1:0,sat:sat/4096,bright:br/4096,edge:e}}
/* every scan: a monster, a clue, or a funny nothing */
/* every scan: a monster, a clue, or a funny nothing */
function outcome(res){scanFake(res)}
function scanFake(res){modal(`<div class="mbox scanning"><div class="egg">${eggSVG(D.BUCKETS[res.bucket][1])}</div><div class="nm">${esc(t('mystery'))}</div></div>`);let i=0;const b=setInterval(()=>{play('beep',i++);if(i>6)clearInterval(b)},170);setTimeout(()=>decide(res),1500)}
function decide(res){const q=questColor(),h=activeHol(),hq=h&&D.HOLS[h],cat=res.ai&&res.ai.cat;let wM=50,wC=25,wN=25;
 const hot=res.bucket===q||(hq&&hq.colors.includes(res.bucket));if(hot){wM+=30;wN-=15}
 if(cat&&cat!=='book'&&cat!=='animal'){wM+=25;wN-=10}if(cat==='book')wC+=45;
 if(S.round.scans>=3&&S.clues.length<3)wC+=15;if(nFound()<3){wM+=60;wN=4;wC=6}
 const roll=Math.random()*(wM+wC+Math.max(wN,2)),type=cat==='animal'?'animal':roll<wM?'mon':roll<wM+wC?'clue':'none';
 S.round.scans++;if(!S.colors.includes(res.bucket))S.colors.push(res.bucket);
 let qmsg='';if(S.quest.date!==today())S.quest={date:today(),done:false};if(!S.quest.done&&res.bucket===q){S.quest.done=true;S.quests++;addStars(5);addXP(40);qmsg=t('questDone')}
 if(hq){const k=holKey(h);if(S.holQuest.key!==k)S.holQuest={key:k,got:[]};if(hq.colors.includes(res.bucket)&&!S.holQuest.got.includes(res.bucket)){S.holQuest.got.push(res.bucket);if(S.holQuest.got.length===hq.colors.length){if(!S.holUnlocked.includes(h))S.holUnlocked.push(h);addXP(80);addStars(10);qmsg=t('questDone')}}}
 save();lastScan=res;
 if(type==='mon')revealMon(res,qmsg);else if(type==='clue')revealClue(qmsg);else if(type==='animal')revealAnimal(qmsg);else revealNone(qmsg);roundCheck()}
const seen=()=>{const r=lastScan;if(!r||!r.thumb)return '';const c=r.ai&&r.ai.cat;return `<div class="seen"><img src="${r.thumb}" alt=""><span>${r.ai?`<b>${esc(t('aiSee',{x:r.ai.label}))}</b>${c?`<br>${esc(CAT_T[c])}`:''}`:`<b>${shp(r.bucket,20)} ${esc(cword(r.bucket))}</b>`}</span></div>`};
const seenSay=()=>{const r=lastScan;if(!r||!r.ai)return '';return (LANG==='en'?t('aiSee',{x:r.ai.label})+'. ':'')+(r.ai.cat&&LANG==='en'?CAT_T[r.ai.cat]+' ':'')};
function revealAnimal(qmsg){addXP(5);addStars(1);play('giggle');modal(`<div class="mbox"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button>${seen()}<svg viewBox="0 0 24 24" class="i bob" style="width:110px;height:110px;color:var(--pink)">${D.EMO.wave}</svg><p class="ptext">${esc(t('animal'))}</p>${qmsg?`<div class="endbadge">${esc(qmsg)}</div>`:''}<div class="btns"><button class="go" data-act="again">${ic('camera')} ${esc(t('scanAgain'))}</button></div></div>`);say(seenSay()+t('animal'));bindReveal();save()}
const eggSVG=(c)=>`<svg viewBox="0 0 120 150" aria-hidden="true"><ellipse cx="60" cy="142" rx="40" ry="7" fill="#000" opacity=".3"/><path d="M60 8C30 8 12 60 12 92a48 48 0 0 0 96 0C108 60 90 8 60 8Z" fill="${c}" stroke="${D.shade(c,-.35)}" stroke-width="4"/><g fill="#fff" opacity=".5"><circle cx="40" cy="70" r="8"/><circle cx="78" cy="50" r="6"/><circle cx="74" cy="104" r="10"/></g><text x="60" y="100" text-anchor="middle" font-size="40" font-weight="800" fill="#0b1230" opacity=".55" font-family="Baloo 2,sans-serif">?</text><path class="crack" d="M22 84l14 8 10-10 12 12 12-10 12 10 14-8" stroke="#1a1030" stroke-width="4" fill="none"/></svg>`;
function pickMon(res){const h=activeHol(),hr=new Date().getHours(),cat=res.ai&&res.ai.cat,cm=cat&&(CATS.find(c=>c[0]===cat)||[])[1];if(cm&&Math.random()<.7)return rnd(cm);if(h&&D.HOLS[h].colors.includes(res.bucket)&&Math.random()<.4)return D.HOLS[h].mon;if((hr>=19||hr<6)&&[9,5,4].includes(res.bucket)&&Math.random()<.35)return 27;return res.bucket*2+res.tex}
function revealMon(res,qmsg){setTimeout(()=>burst(innerWidth/2,innerHeight*.4,32),150);const id=pickMon(res),m=D.MONS[id],sp=Math.random()<1/15,rec=S.found[id],isNew=!rec,n=(rec?rec.n:0)+1;
 S.found[id]={n,first:rec?rec.first:today(),sp:(rec&&rec.sp)||sp};const grew=n===3;
 addStars(isNew?3:1);addXP(isNew?30:10);if(m.hol&&!S.holUnlocked.includes(m.hol))S.holUnlocked.push(m.hol);
 play('reveal');setTimeout(()=>play('fanfare'),500);confetti();
 modal(`<div class="mbox reveal"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button>${seen()}${D.monSVG(m,{sp:S.found[id].sp,crown:n>=3})}<div class="nm">${esc(m.name)}</div><div class="sub">No. ${pad(id+1)} ${isNew?`<span class="new">New!</span>`:`<span>×${n}</span>`} ${lvlStars(n)}</div><p class="ptext" style="margin:8px 0">${esc(m.power)}</p>${qmsg?`<div class="endbadge">${ic('check')} ${esc(qmsg)}</div>`:''}
 <div class="btns"><button class="go" data-act="again">${ic('camera')} ${esc(t('scanAgain'))}</button><button class="tb" data-act="den">${ic('grid')}</button><button class="tb" data-act="card" aria-label="${esc(t('makeCard'))}">${ic('cards')}</button></div></div>`);
 say(seenSay()+(isNew?t('found',{m:m.name}):t('again',{m:m.name}))+' '+(LANG==='en'?m.power+'.':'')+(grew?' '+t('grew',{m:m.name}):'')+(qmsg?' '+qmsg:''));
 bindReveal(()=>{draft=monDraft(id);go('cards',{keep:1})});checkBadges()}
function revealClue(qmsg){let left=D.CLUES.map((c,i)=>i).filter(i=>!S.clues.includes(i));const ci=rnd(left),[k,art]=D.CLUES[ci];S.clues.push(ci);addXP(15);addStars(1);play('clue');
 let solved='';if(S.clues.length>=3){S.cases++;S.clues=[];const secret=[28,29].find(i=>!S.found[i]);addXP(60);addStars(10);if(secret!=null){S.found[secret]={n:1,first:today(),sp:false};solved=t('caseSolved',{m:D.MONS[secret].name})}else solved=t('caseSolved',{m:'+10 ★'});setTimeout(()=>{play('fanfare');confetti()},900)}
 save();modal(`<div class="mbox"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button>${seen()}<svg viewBox="0 0 100 100" width="150" class="bob" aria-hidden="true">${art}</svg><div class="nm">${esc(t('gotClue',{c:''}))}</div><p class="ptext">${esc(t('cl_'+k))}</p><div class="btns" style="justify-content:center">${[0,1,2].map(i=>`<span class="sw" style="width:46px;height:46px;background:${i<(solved?3:S.clues.length)?'var(--sun)':'#2a3670'}">${ic('search')}</span>`).join('')}</div>${solved?`<div class="endbadge">${ic('trophy')} ${esc(solved)}</div>${D.monSVG(D.MONS[[28,29].find(i=>S.found[i]&&S.found[i].first===today())??28])}`:`<p style="color:var(--mute)">${esc(t('caseNew'))}</p>`}${qmsg?`<div class="endbadge">${esc(qmsg)}</div>`:''}<div class="btns"><button class="go" data-act="again">${ic('camera')} ${esc(t('scanAgain'))}</button></div></div>`);
 say(seenSay()+t('gotClue',{c:t('cl_'+k)})+(solved?' '+solved:''));bindReveal();checkBadges()}
function revealNone(qmsg){const k='no'+ri(6);addXP(3);addStars(1);play('dud');
 modal(`<div class="mbox">${seen()}<svg viewBox="0 0 200 160" width="200" aria-hidden="true"><g class="wig"><ellipse cx="100" cy="150" rx="50" ry="7" fill="#000" opacity=".3"/><path d="M50 80h100l-8 66H58z" fill="#2a3670" stroke="#5fd4ff" stroke-width="4"/><path d="M42 64h116v18H42z" fill="#3d4f9a" transform="rotate(-12 42 64)"/><circle cx="84" cy="110" r="5" fill="#fff"/><circle cx="116" cy="110" r="5" fill="#fff"/><path d="M88 128q12-8 24 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g><path d="M150 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffd23f"/></svg><div class="nm">${esc(t('nothing'))}</div><p class="ptext">${esc(t(k))}</p>${qmsg?`<div class="endbadge">${esc(qmsg)}</div>`:''}<div class="btns"><button class="go" data-act="again">${ic('camera')} ${esc(t('scanAgain'))}</button></div></div>`);
 say(seenSay()+t(k));bindReveal();save()}
function roundCheck(){if(S.round.scans>=5){const n=S.round.n;S.round={n:n+1,scans:0};addXP(50);addStars(5);save();whenFree(()=>{play('level');confetti();modal(`<div class="mbox"><svg viewBox="0 0 100 100" width="150" class="bob" aria-hidden="true">${D.STK.crown}</svg><div class="nm">${esc(t('roundDone',{n}))}</div><p class="ptext">+50 XP · +5 ★</p><div class="btns"><button class="go" data-close>${ic('check')} ${esc(t('ok'))}</button></div></div>`);say(t('roundDone',{n}))});checkBadges()}
 if(cur==='scan')setTimeout(()=>{if(cur==='scan'&&!stream){const keep=stream;renderScanLite()}},50)}
function renderScanLite(){/* refresh counters without restarting camera */const p=$$('#s-scan .pill');if(!p.length)return;p[0].innerHTML=`${ic('again')} ${esc(t('round',{n:S.round.n}))} <span style="display:inline-flex;gap:4px;margin-inline-start:6px">${[0,1,2,3,4].map(i=>`<span style="width:14px;height:14px;border-radius:50%;background:${i<S.round.scans?'var(--cyan)':'#2a3670'}"></span>`).join('')}</span>`;p[1].innerHTML=`${ic('search')} ${esc(t('clueN',{n:S.clues.length}))}`}
function bindReveal(card){$('#ov').querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const a=b.dataset.act;closeModal();if(a==='again'){if(cur!=='scan')go('scan',{quiet:1});else{renderScanLite();shoot()}}if(a==='den')go('den');if(a==='card'&&card)card()})}
const lvlStars=n=>`<span class="lvl">${[1,2,3].map(i=>`<svg viewBox="0 0 24 24"><path d="${D.SH.star}" fill="${i<=Math.min(n,3)?'#ffd23f':'#2a3670'}"/></svg>`).join('')}</span>`;

/* ---------- DEN ---------- */
function renderDen(){const h=activeHol();
 $('#s-den').innerHTML=`<h2>${ic('grid')} ${esc(t('nav_den'))} <span class="pill">${nFound()} / ${D.MONS.length}</span></h2><div class="den">${D.MONS.map((m,i)=>{const f=S.found[i];const tag=m.hol?stk(D.STK_HOL[m.hol][0],26):m.night?`<svg viewBox="0 0 24 24" width="26"><path d="${D.SH.moon}" fill="#ffd23f"/></svg>`:m.secret?`<svg viewBox="0 0 24 24" class="i" style="width:26px;height:26px;color:var(--sun)">${IC.search}</svg>`:'';
  return `<button class="dslot ${f?'got':'lock'} ${m.hol?'hol':''}" data-i="${i}" aria-label="${esc(f?m.name:'?')}">${D.monSVG(m,{sp:f&&f.sp,crown:f&&f.n>=3})}<span class="no">${pad(i+1)}</span><span class="tag">${tag}</span>${f?`<span class="dn">${esc(m.name)}</span>${lvlStars(f.n)}`:m.hol||m.night||m.secret?`<span class="hint">?</span>`:`<span class="hint">${shp(m.b,26)}<span style="font-size:15px">${esc(t(m.t?'bumpy':'smooth'))}</span></span>`}</button>`}).join('')}</div>`;
 $$('#s-den .dslot').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,m=D.MONS[i],f=S.found[i];
  if(!f){play('wobble');if(m.hol)say(t('holHint',{h:t('h_'+m.hol)}));else if(m.night)say(t('nightHint'));else if(m.secret)say(t('caseNew'));else say(t('findHint',{t:t(m.t?'bumpy':'smooth'),c:cword(m.b)}));return}
  play('reveal');modal(`<div class="mbox reveal"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button>${D.monSVG(m,{sp:f.sp,crown:f.n>=3})}<div class="nm">${esc(m.name)}</div><div class="sub">No. ${pad(i+1)} · ×${f.n} ${lvlStars(f.n)}</div><p class="ptext">${esc(m.power)}</p><div class="btns"><button class="tb" id="mSay">${ic('speak')}</button><button class="go" id="mCard">${ic('cards')} ${esc(t('makeCard'))}</button></div></div>`);
  say(m.name+'! '+(LANG==='en'?m.power:''));$('#mSay').onclick=()=>say(m.name+'! '+(LANG==='en'?m.power:''));$('#mCard').onclick=()=>{closeModal();draft=monDraft(i);go('cards',{keep:1})}})}

/* ---------- CARD MAKER ---------- */
const W=500,H=700,AX=36,AY=88,AW=428,AH=300,FNT='Fredoka,"Baloo 2",system-ui,sans-serif';
let draft=null,editIdx=-1,deckFilter=-1,dragging=null;
const imgCache={};
const loadImg=src=>imgCache[src]||(imgCache[src]=new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>{delete imgCache[src];rej()};i.src=src}));
const svgURL=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const rr=(x,a,b,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)};
const rollStats=()=>({hp:30+ri(13)*10,atk:10+ri(9)*10,def:10+ri(9)*10});
const randName=()=>rnd(D.NAME_A)+' '+rnd(D.NAME_B)+rnd(D.NAME_C);
function newDraft(){const s=rollStats(),mv=rnd(D.MOVES);return Object.assign({name:randName(),el:ri(4),border:0,foil:'none',stickers:[],art:null,move:mv[0],moveText:mv[1],maker:S.name||'',deck:-1},s)}
function monDraft(id){const m=D.MONS[id],f=S.found[id]||{},mv=D.MOVES[id%D.MOVES.length];return {name:m.name,el:D.BUCKET2EL[m.b],border:0,foil:'none',stickers:[],art:{t:'mon',id,sp:!!f.sp},hp:50+(id*7%10)*10,atk:20+(id*13%7)*10,def:20+(id*17%6)*10,move:mv[0],moveText:mv[1],maker:S.name||'',deck:-1}}
function starP(x,cx,cy,r,col){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}x.closePath();x.fillStyle=col;x.fill()}
function wrapText(x,s,px,py,mw,lh,max){const words=String(s).split(/\s+/);let line='',n=0;for(const w of words){const tst=line?line+' '+w:w;if(x.measureText(tst).width>mw&&line){x.fillText(line,px,py+n*lh);n++;line=w;if(n>=max-1){/* last line */}}else line=tst;if(n>=max)return}if(n<max)x.fillText(line,px,py+n*lh)}
function paintBorder(x,bd,elc){x.save();rr(x,0,0,W,H,34);x.clip();const a=bd.a||elc,b=bd.b||D.shade(elc,.6);
 if(bd.pat==='rainbow'){const g=x.createLinearGradient(0,0,W,H);['#ff5a5f','#ff9f43','#ffd23f','#4cd37b','#3d8bff','#9b6bff'].forEach((c,i)=>g.addColorStop(i/5,c));x.fillStyle=g;x.fillRect(0,0,W,H)}
 else if(bd.pat==='el'||bd.pat==='grad'){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,a);x.fillStyle=g;x.fillRect(0,0,W,H)}
 else{x.fillStyle=a;x.fillRect(0,0,W,H);x.fillStyle=b;x.strokeStyle=b;
  if(bd.pat==='stripe'){x.lineWidth=22;x.beginPath();for(let i=-H;i<W+H;i+=56){x.moveTo(i,0);x.lineTo(i+H,H)}x.stroke()}
  if(bd.pat==='dots')for(let yy=12;yy<H;yy+=36)for(let xx=(yy/36%2)*18+10;xx<W;xx+=36){x.beginPath();x.arc(xx,yy,8,0,7);x.fill()}
  if(bd.pat==='stars')for(let yy=16;yy<H;yy+=48)for(let xx=(yy/48%2)*24+14;xx<W;xx+=48)starP(x,xx,yy,9,b);
  if(bd.pat==='wave'){x.lineWidth=6;x.globalAlpha=.5;for(let yy=0;yy<H;yy+=28){x.beginPath();for(let xx=0;xx<=W;xx+=10)x.lineTo(xx,yy+Math.sin(xx/22)*6);x.stroke()}x.globalAlpha=1}
  if(bd.pat==='spikes'){for(let i=0;i<W;i+=34){x.beginPath();x.moveTo(i,0);x.lineTo(i+17,24);x.lineTo(i+34,0);x.fill();x.beginPath();x.moveTo(i,H);x.lineTo(i+17,H-24);x.lineTo(i+34,H);x.fill()}for(let i=0;i<H;i+=34){x.beginPath();x.moveTo(0,i);x.lineTo(16,i+17);x.lineTo(0,i+34);x.fill();x.beginPath();x.moveTo(W,i);x.lineTo(W-16,i+17);x.lineTo(W,i+34);x.fill()}}
  if(bd.pat==='drips'){for(let i=6;i<W;i+=30){const l=14+((i*37)%30);rr(x,i,-10,14,l+10,7);x.fill()}x.fillRect(0,0,W,8)}}
 x.restore()}
async function drawCard(cv,cd,opts={}){try{await document.fonts.ready}catch(e){}
 const x=cv.getContext('2d');cv.width=W;cv.height=H;const el=D.ELS[cd.el]||D.ELS[0],bd=D.BORDERS[cd.border]||D.BORDERS[0],vil=bd.pro;
 x.clearRect(0,0,W,H);paintBorder(x,bd,el.c);rr(x,16,16,W-32,H-32,24);x.fillStyle=vil?'#0a0a12':'#0d1533';x.fill();
 x.textBaseline='middle';x.textAlign='left';x.fillStyle='#eef3ff';let fs=38;const nm=cd.name||'?';x.font=`800 ${fs}px ${FNT}`;while(x.measureText(nm).width>290&&fs>18){fs-=2;x.font=`800 ${fs}px ${FNT}`}x.fillText(nm,36,54);
 x.textAlign='right';x.fillStyle=el.c;x.font=`800 30px ${FNT}`;x.fillText(cd.hp,W-40,56);x.font=`800 16px ${FNT}`;x.fillStyle='#a9b8e6';x.fillText(t('hp'),W-40-x.measureText(String(cd.hp)).width*1.9-6,58);x.textAlign='left';
 x.save();rr(x,AX,AY,AW,AH,18);x.clip();const rg=x.createRadialGradient(W/2,AY+AH/2,20,W/2,AY+AH/2,260);rg.addColorStop(0,D.shade(el.c,.15));rg.addColorStop(1,vil?'#000':'#101a40');x.fillStyle=rg;x.fillRect(AX,AY,AW,AH);
 try{if(cd.art&&cd.art.t==='photo'){const im=await loadImg(cd.art.src);const z=cd.art.z||1,sc=Math.max(AW/im.width,AH/im.height)*z,w=im.width*sc,h=im.height*sc;x.drawImage(im,AX+(AW-w)/2+(cd.art.ox||0)*AW,AY+(AH-h)/2+(cd.art.oy||0)*AH,w,h)}
  else if(cd.art&&cd.art.t==='mon'){const m=D.MONS[cd.art.id];const im=await loadImg(svgURL(D.monSVG(m,{sp:cd.art.sp})));x.drawImage(im,W/2-140,AY+10,280,280)}
  else{x.strokeStyle='#5fd4ff88';x.setLineDash([12,10]);x.lineWidth=4;rr(x,AX+20,AY+20,AW-40,AH-40,16);x.stroke();x.setLineDash([]);const ci=await loadImg(svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#5fd4ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC.camera}</svg>`));x.drawImage(ci,W/2-50,AY+AH/2-50,100,100)}}catch(e){}
 x.restore();rr(x,AX,AY,AW,AH,18);x.lineWidth=5;x.strokeStyle=el.c;x.stroke();
 for(const s of cd.stickers||[]){try{const im=await loadImg(svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${D.STK[s.k]}</svg>`));x.save();x.translate(s.x,s.y);x.rotate(s.r||0);x.drawImage(im,-s.s/2,-s.s/2,s.s,s.s);x.restore()}catch(e){}}
 rr(x,36,404,190,42,21);x.fillStyle=el.c;x.fill();try{const ii=await loadImg(svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${el.p}" fill="#0b1230"/></svg>`));x.drawImage(ii,48,411,28,28)}catch(e){}x.fillStyle='#0b1230';x.font=`800 22px ${FNT}`;x.fillText(t(el.k),84,426);
 x.fillStyle='#ffd23f';x.font=`800 21px ${FNT}`;x.fillText(cd.move||'',36,470);x.fillStyle='#dfe7ff';x.font=`600 18px ${FNT}`;wrapText(x,cd.moveText||'',36,498,428,24,2);
 [['atk',cd.atk,'#ff7a5a'],['def',cd.def,'#5fd4ff']].forEach(([k,v,c],i)=>{const y=566+i*36;x.fillStyle='#a9b8e6';x.font=`700 18px ${FNT}`;x.fillText(t(k),36,y);rr(x,150,y-10,260,20,10);x.fillStyle='#1d2856';x.fill();rr(x,150,y-10,Math.max(20,260*v/100),20,10);x.fillStyle=c;x.fill();x.fillStyle='#eef3ff';x.textAlign='right';x.font=`800 20px ${FNT}`;x.fillText(v,464,y);x.textAlign='left'});
 x.fillStyle='#6f80b8';x.font=`600 14px ${FNT}`;x.fillText((cd.maker?cd.maker+' · ':'')+'Blinkabloo',36,664);x.textAlign='right';x.fillText('No. '+String(cd.n||'').padStart(3,'0'),464,664);x.textAlign='left';
 x.save();rr(x,0,0,W,H,34);x.clip();
 if(cd.foil&&cd.foil!=='none'){const cols=cd.foil==='lava'?['#ff3c00','#ffd23f','#ff7a00','#ffd23f']:cd.foil==='galaxy'?['#9b6bff','#5fd4ff','#ff7ac6','#5fd4ff']:['#ff5ac8','#ffd23f','#4cd37b','#5fd4ff','#9b6bff'];
  x.globalCompositeOperation='overlay';x.globalAlpha=.32;const g=x.createLinearGradient(0,0,W*.6,H*.6);for(let i=0;i<=24;i++)g.addColorStop(i/24,cols[i%cols.length]);x.fillStyle=g;x.fillRect(0,0,W,H);
  x.globalCompositeOperation='screen';x.globalAlpha=.07;const g2=x.createLinearGradient(W,0,0,H);for(let i=0;i<=10;i++)g2.addColorStop(i/10,i%2?'#ffffff':cols[i%cols.length]);x.fillStyle=g2;x.fillRect(0,0,W,H);
  x.globalCompositeOperation='lighter';x.globalAlpha=.75;for(let i=0;i<(cd.foil==='galaxy'?44:18);i++){const sx=(i*97+13)%W,sy=(i*61+29)%H,r=.6+(i%3)*.5;const sg=x.createRadialGradient(sx,sy,0,sx,sy,r*4);sg.addColorStop(0,'#fff');sg.addColorStop(1,'#fff0');x.fillStyle=sg;x.fillRect(sx-r*4,sy-r*4,r*8,r*8)}}
 x.globalCompositeOperation='source-over';x.globalAlpha=1;const gl=x.createLinearGradient(0,0,W,H*.7);gl.addColorStop(0,'#ffffff30');gl.addColorStop(.35,'#ffffff00');gl.addColorStop(.62,'#ffffff00');gl.addColorStop(.7,'#ffffff14');gl.addColorStop(.78,'#ffffff00');x.fillStyle=gl;x.fillRect(0,0,W,H);x.restore()
 return cv}
const cardCap=()=>PRO()?Infinity:12;
function renderCards(opt={}){if(!draft||(!opt.keep&&editIdx<0&&!draft))draft=newDraft();if(!opt.keep&&!draft)draft=newDraft();
 const h=activeHol(),holB=D.BORDERS.map((b,i)=>[b,i]).filter(([b])=>!b.hol||b.hol===h||S.holUnlocked.includes(b.hol));
 const stks=D.STK_FREE.concat(Object.keys(D.STK_HOL).filter(k=>k===h||S.holUnlocked.includes(k)).flatMap(k=>D.STK_HOL[k]));
 $('#s-cards').innerHTML=`<div class="cm"><div class="cardcol"><div class="cardwrap" id="cwrap"><canvas id="cv" width="500" height="700" aria-label="Card preview"></canvas><div class="holo" id="holo"></div></div><p class="cardhint">${esc(t('dragHint'))}</p>
 <div class="grp" id="zoomRow" hidden><label class="lbl" for="zoom">${ic('search')} ${esc(t('zoom'))}</label><input type="range" id="zoom" min="1" max="3" step="0.05"></div></div>
 <div class="tools">
 <div class="grp"><span class="lbl">${ic('photo')} ${esc(t('picture'))}</span><div class="btns"><button class="tb" id="cCam" aria-label="${esc(t('takePhoto'))}">${ic('camera')}</button><button class="tb" id="cPick" aria-label="${esc(t('pickPhoto'))}">${ic('photo')}</button><button class="tb" id="cMon" aria-label="${esc(t('useMonster'))}">${ic('monster')}</button></div></div>
 <div class="grp"><span class="lbl">${ic('star')} ${esc(t('type'))}</span><div class="btns">${D.ELS.map((e,i)=>`<button class="chip ${draft.el===i?'on':''}" data-el="${i}" aria-label="${esc(t(e.k))}" style="background:${draft.el===i?e.c:''}"><svg viewBox="0 0 24 24"><path d="${e.p}" fill="${draft.el===i?'#0b1230':e.c}"/></svg></button>`).join('')}</div></div>
 <div class="grp"><span class="lbl">${ic('sticker')} ${esc(t('stickers'))}</span><div class="scrollrow">${stks.map(k=>`<button class="chip" data-stk="${k}" aria-label="${k}">${stk(k,40)}</button>`).join('')}<button class="chip" id="unStk" aria-label="${esc(t('undoSticker'))}">${ic('undo')}</button></div></div>
 <div class="grp"><span class="lbl">${ic('cards')} ${esc(t('border'))}</span><div class="scrollrow">${holB.map(([b,i])=>`<button class="chip bd ${draft.border===i?'on':''}" data-bd="${i}" aria-label="${esc(b.n)}" style="--bdg:${b.pat==='rainbow'?'linear-gradient(135deg,#ff5a5f,#ffd23f,#4cd37b,#3d8bff,#9b6bff)':b.pat==='el'?D.ELS[draft.el].c:`linear-gradient(135deg,${b.a},${b.b})`}">${b.pro&&!PRO()?`<span class="lockb">${ic('lock')}</span>`:''}${b.hol?stk(D.STK_HOL[b.hol][0],28):''}</button>`).join('')}</div></div>
 <div class="grp"><span class="lbl">${ic('star')} ${esc(t('foil'))}</span><div class="btns">${D.FOILS.map(f=>`<button class="tb ${draft.foil===f?'on':''}" data-foil="${f}">${esc(t('f_'+f))}${f!=='none'&&!PRO()?`<span class="lockb">${ic('lock')}</span>`:''}</button>`).join('')}</div></div>
 <div class="grp"><label class="lbl" for="cName">${esc(t('name'))}</label><div class="btns"><input id="cName" maxlength="24"><button class="tb" id="cNameDice" aria-label="${esc(t('magicDice'))}">${ic('dice')}</button></div></div>
 <div class="grp"><span class="lbl">${ic('dice')} ${esc(t('stats'))}</span><div class="statrow"><label>${esc(t('hp'))}<input type="number" id="sHp" min="10" max="300" step="10" inputmode="numeric"></label><label>${esc(t('atk'))}<input type="number" id="sAtk" min="1" max="100" inputmode="numeric"></label><label>${esc(t('def'))}<input type="number" id="sDef" min="1" max="100" inputmode="numeric"></label></div><div class="btns" style="margin-top:8px"><button class="go alt" id="cDice">${ic('dice')} ${esc(t('magicDice'))}</button></div></div>
 <div class="grp"><label class="lbl" for="cMove">${esc(t('moveName'))}</label><input id="cMove" maxlength="28"><label class="lbl" for="cMoveT" style="margin-top:8px">${esc(t('moveText'))}</label><textarea id="cMoveT" maxlength="80" rows="2"></textarea></div>
 <div class="grp"><span class="lbl">${esc(t('deck'))}</span><div class="deckchips">${[-1,0,1,2].map(d=>`<button class="dchip ${draft.deck===d?'on':''}" data-deck="${d}">${d<0?'·':`<span class="dot" style="--d:${['#ff7ac6','#5fd4ff','#ffd23f'][d]}"></span>${esc(S.decks[d])}`}</button>`).join('')}</div></div>
 <div class="btns"><button class="go" id="cSave">${ic('check')} ${esc(t('saveCard'))}</button><button class="tb" id="cNew">${ic('plus')} ${esc(t('newCard'))}</button>${editIdx>=0?`<button class="tb" id="cDel">${ic('trash')} ${esc(t('deleteCard'))}</button>`:''}</div>
 </div></div>
 <h3>${ic('cards')} ${esc(t('myCards'))} <span class="pill" style="min-height:40px">${S.cards.length}${PRO()?'':' / 12'}</span></h3>
 <div class="deckchips">${[-1,0,1,2].map(d=>`<button class="dchip ${deckFilter===d?'on':''}" data-filter="${d}">${d<0?esc(t('all')):`<span class="dot" style="--d:${['#ff7ac6','#5fd4ff','#ffd23f'][d]}"></span>${esc(S.decks[d])}`}</button>`).join('')}</div>
 <div class="mycards" id="myCards"></div>
 <div class="btns"><button class="go alt" id="cPrint" ${S.cards.length?'':'disabled'}>${ic('print')} ${esc(t('printSheet'))}</button><button class="tb" id="cPng">${ic('save')} ${esc(t('saveImage'))}</button><button class="tb" id="cBattle">${ic('sword')} ${esc(t('nav_battle'))}</button></div>
 <p class="note">${ic('shield')}<span>${esc(t('p2'))}</span></p>`;
 const sv=(id,v)=>$(id).value=v;sv('#cName',draft.name);sv('#sHp',draft.hp);sv('#sAtk',draft.atk);sv('#sDef',draft.def);sv('#cMove',draft.move);sv('#cMoveT',draft.moveText);
 $('#zoomRow').hidden=!(draft.art&&draft.art.t==='photo');if(draft.art&&draft.art.t==='photo')$('#zoom').value=draft.art.z||1;
 redraw();bindCards();renderMyCards();
}
let rdPending=false;
function redraw(){if(rdPending)return;rdPending=true;requestAnimationFrame(async()=>{rdPending=false;const cv=$('#cv');if(!cv)return;await drawCard(cv,draft);const h=$('#holo');if(h)h.className='holo '+(draft.foil!=='none'?draft.foil:'')})}
function proAsk(){play('wobble');modal(`<div class="mbox pro"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><svg viewBox="0 0 100 100" width="120" aria-hidden="true">${D.STK.crown}</svg><div class="nm">${esc(t('proName'))}</div><p class="ptext">${esc(t('proAsk'))}</p><div class="btns"><button class="tb" id="proGo">${ic('lock')} ${esc(t('nav_parent'))}</button></div></div>`);say(t('proAsk'));$('#proGo').onclick=()=>gate(()=>{go('parent');setTimeout(()=>{const p=$('#proBox');if(p)p.scrollIntoView({behavior:'smooth'})},200)})}
function bindCards(){const sc=$('#s-cards');
 sc.querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{draft.el=+b.dataset.el;say(t(D.ELS[draft.el].k));renderCards({keep:1})});
 sc.querySelectorAll('[data-bd]').forEach(b=>b.onclick=()=>{const i=+b.dataset.bd;if(D.BORDERS[i].pro&&!PRO())return proAsk();draft.border=i;sc.querySelectorAll('[data-bd]').forEach(x=>x.classList.toggle('on',x===b));redraw()});
 sc.querySelectorAll('[data-foil]').forEach(b=>b.onclick=()=>{const f=b.dataset.foil;if(f!=='none'&&!PRO())return proAsk();draft.foil=f;play('reveal');sc.querySelectorAll('[data-foil]').forEach(x=>x.classList.toggle('on',x===b));redraw()});
 sc.querySelectorAll('[data-stk]').forEach(b=>b.onclick=()=>{if(draft.stickers.length>=12)return;play('pop');draft.stickers.push({k:b.dataset.stk,x:120+ri(260),y:AY+40+ri(AH-80),s:90,r:(Math.random()-.5)*.6});redraw()});
 $('#unStk').onclick=()=>{draft.stickers.pop();play('whoosh');redraw()};
 sc.querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>{draft.deck=+b.dataset.deck;sc.querySelectorAll('[data-deck]').forEach(x=>x.classList.toggle('on',x===b))});
 sc.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{deckFilter=+b.dataset.filter;sc.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('on',x===b));renderMyCards()});
 $('#cName').oninput=e=>{draft.name=e.target.value;redraw()};$('#cMove').oninput=e=>{draft.move=e.target.value;redraw()};$('#cMoveT').oninput=e=>{draft.moveText=e.target.value;redraw()};
 [['#sHp','hp',10,300],['#sAtk','atk',1,100],['#sDef','def',1,100]].forEach(([id,k,a,b])=>$(id).onchange=e=>{draft[k]=clamp(Math.round(+e.target.value||a),a,b);e.target.value=draft[k];redraw()});
 $('#cNameDice').onclick=()=>{play('dice');draft.name=randName();$('#cName').value=draft.name;say(draft.name);redraw()};
 $('#cDice').onclick=()=>{play('dice');Object.assign(draft,rollStats());const mv=rnd(D.MOVES);draft.move=mv[0];draft.moveText=mv[1];['#sHp','#sAtk','#sDef'].forEach((id,i)=>$(id).value=draft[['hp','atk','def'][i]]);$('#cMove').value=draft.move;$('#cMoveT').value=draft.moveText;say(draft.move+'! '+t('atk')+' '+draft.atk+', '+t('def')+' '+draft.def);redraw()};
 $('#cCam').onclick=()=>openPicker(true,loadPhoto);$('#cPick').onclick=()=>openPicker(false,loadPhoto);
 $('#cMon').onclick=()=>{const ids=Object.keys(S.found).map(Number);if(!ids.length){say(t('noMon'));return}modal(`<div class="mbox"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><h2>${ic('monster')} ${esc(t('useMonster'))}</h2><div class="den">${ids.map(i=>`<button class="dslot got" data-pm="${i}">${D.monSVG(D.MONS[i],{sp:S.found[i].sp})}<span class="dn">${esc(D.MONS[i].name)}</span></button>`).join('')}</div></div>`);$$('#ov [data-pm]').forEach(b=>b.onclick=()=>{const keep={name:draft.name};const i=+b.dataset.pm;draft.art={t:'mon',id:i,sp:!!S.found[i].sp};if(!draft.name||D.NAME_A.some(a=>draft.name.startsWith(a)))draft.name=D.MONS[i].name;draft.el=D.BUCKET2EL[D.MONS[i].b];closeModal();renderCards({keep:1})})};
 $('#zoom').oninput=e=>{if(draft.art&&draft.art.t==='photo'){draft.art.z=+e.target.value;redraw()}};
 $('#cSave').onclick=saveCard;$('#cNew').onclick=()=>{editIdx=-1;draft=newDraft();play('whoosh');renderCards({keep:1})};
 if($('#cDel'))$('#cDel').onclick=()=>{S.cards.splice(editIdx,1);editIdx=-1;draft=newDraft();saveNow();play('whoosh');renderCards({keep:1})};
 $('#cPrint').onclick=()=>gate(printSheet);$('#cPng').onclick=()=>gate(savePng);$('#cBattle').onclick=()=>go('battle');
 const cw=$('#cwrap'),cv=$('#cv');
 const toCard=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
 cw.addEventListener('pointerdown',e=>{const [px,py]=toCard(e);for(let i=draft.stickers.length-1;i>=0;i--){const s=draft.stickers[i];if(Math.hypot(px-s.x,py-s.y)<s.s/2){dragging={s,dx:px-s.x,dy:py-s.y};break}}
  if(!dragging&&draft.art&&draft.art.t==='photo'&&px>AX&&px<AX+AW&&py>AY&&py<AY+AH)dragging={photo:1,sx:px,sy:py,ox:draft.art.ox||0,oy:draft.art.oy||0};if(dragging){cw.setPointerCapture(e.pointerId);e.preventDefault()}});
 cw.addEventListener('pointermove',e=>{const r=cw.getBoundingClientRect(),qx=(e.clientX-r.left)/r.width,qy=(e.clientY-r.top)/r.height;if(!calm()){cw.classList.add('tilt');cw.style.setProperty('--rx',(qx-.5)*16+'deg');cw.style.setProperty('--ry',(.5-qy)*16+'deg');cw.style.setProperty('--hx',qx*100+'%');cw.style.setProperty('--hy',qy*100+'%')}
  if(!dragging)return;const [px,py]=toCard(e);if(dragging.s){dragging.s.x=clamp(px-dragging.dx,0,W);dragging.s.y=clamp(py-dragging.dy,0,H)}else{draft.art.ox=clamp(dragging.ox+(px-dragging.sx)/AW,-1,1);draft.art.oy=clamp(dragging.oy+(py-dragging.sy)/AH,-1,1)}redraw()});
 const end=()=>{dragging=null;cw.classList.remove('tilt');cw.style.setProperty('--rx','0deg');cw.style.setProperty('--ry','0deg')};cw.addEventListener('pointerup',end);cw.addEventListener('pointercancel',end);cw.addEventListener('pointerleave',()=>{if(!dragging)end()});
}
async function loadPhoto(f){let im;try{im=await fileToImage(f)}catch(e){play('buzz');toast(esc(t('badPhoto')));return}const [iw,ih]=dims(im);const c=document.createElement('canvas'),mx=900,sc=Math.min(1,mx/Math.max(iw,ih));c.width=Math.round(iw*sc);c.height=Math.round(ih*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const r=analyze(c,c.width,c.height);
 draft.art={t:'photo',src:c.toDataURL('image/jpeg',.8),z:1,ox:0,oy:0};draft.el=D.BUCKET2EL[r.bucket];draft.atk=clamp(Math.round(20+r.sat*80),10,99);draft.def=clamp(Math.round(20+r.edge*900),10,99);draft.hp=clamp(Math.round((40+r.bright*120)/10)*10,30,200);play('reveal');say(t(D.ELS[draft.el].k)+'!');renderCards({keep:1})}
$('#fCardCam').onchange=$('#fCardPick').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)loadPhoto(f)};
function saveCard(){if(editIdx<0&&S.cards.length>=cardCap()){say(t('cardFull'));return proAsk()}
 const c=clone(draft);if(editIdx>=0)S.cards[editIdx]=c;else{c.n=S.nextCard++;c.id=Date.now().toString(36);S.cards.push(c);S.cardsMade++;addXP(20);addStars(2)}
 if(!saveNow()){if(editIdx<0){S.cards.pop();S.cardsMade--}toast(t('cardFull'));return}
 play('fanfare');confetti();say(t('cardSaved'));editIdx=S.cards.indexOf(c);draft=clone(c);checkBadges();renderCards({keep:1})}
async function renderMyCards(){const box=$('#myCards');if(!box)return;const list=S.cards.map((c,i)=>[c,i]).filter(([c])=>deckFilter<0||c.deck===deckFilter);
 if(!list.length){box.innerHTML=`<div class="empty">${ic('cards')}</div>`;return}box.innerHTML=list.map(([c,i])=>`<button data-ci="${i}" class="${i===editIdx?'sel':''}" aria-label="${esc(c.name)}"><canvas width="500" height="700"></canvas></button>`).join('');
 box.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{editIdx=+b.dataset.ci;draft=clone(S.cards[editIdx]);play('whoosh');renderCards({keep:1})});
 for(const b of box.querySelectorAll('[data-ci]')){await drawCard(b.querySelector('canvas'),S.cards[+b.dataset.ci])}}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
async function saveFile(name,data,fallback){if(dl){try{await dl.save({filename:name,data});toast(ic('check')+' '+esc(t('saved')))}catch(e){if(e&&e.code==='declined')return;if(e&&e.code==='host_unavailable'){toast(esc(t('oops')));return}fallback&&fallback()}}else{try{fallback()}catch(e){toast(esc(t('oops')))}}}
const blobDownload=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)};
function printSheet(){const paper=M.settings.paper==='auto'?(D.LETTER.includes(REG)?'letter':'a4'):M.settings.paper;
 modal(`<div class="mbox"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><h2 style="justify-content:center">${ic('print')} ${esc(t('printSheet'))}</h2><p>${S.cards.length} · ${paper.toUpperCase()}</p><div class="btns"><button class="go" data-per="9">${esc(t('perPage',{n:9}))}</button><button class="go alt" data-per="6">${esc(t('perPage',{n:6}))}</button></div></div>`);
 $$('#ov [data-per]').forEach(b=>b.onclick=async()=>{const per=+b.dataset.per;b.disabled=true;b.textContent='...';try{
  if(!window.jspdf)await loadScript('jspdf.umd.min.js').catch(()=>loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'));
  const land=per===6,doc=new window.jspdf.jsPDF({unit:'in',format:paper,orientation:land?'landscape':'portrait'}),pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight(),cols=3,rows=land?2:3,m=.3;
  const ch=Math.min((ph-2*m)/rows,(pw-2*m)/cols*1.4),cw=ch/1.4,gx=(pw-cw*cols)/2,gy=(ph-ch*rows)/2,cv=document.createElement('canvas');
  for(let i=0;i<S.cards.length;i++){if(i&&i%per===0)doc.addPage();const k=i%per,c=k%cols,r=Math.floor(k/cols);await drawCard(cv,S.cards[i]);doc.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',gx+c*cw,gy+r*ch,cw,ch)}
  const pages=doc.getNumberOfPages();for(let p=1;p<=pages;p++){doc.setPage(p);doc.setDrawColor(160);doc.setLineWidth(.01);if(doc.setLineDashPattern)doc.setLineDashPattern([.06,.06],0);for(let c=0;c<=cols;c++)doc.line(gx+c*cw,.1,gx+c*cw,ph-.1);for(let r=0;r<=rows;r++)doc.line(.1,gy+r*ch,pw-.1,gy+r*ch)}
  const blob=doc.output('blob');closeModal();await saveFile('blinkabloo-cards.pdf',blob,()=>doc.save('blinkabloo-cards.pdf'))}catch(e){logErr('pdf '+e);closeModal();toast(esc(t('oops')))}})}
async function savePng(){const cv=document.createElement('canvas');await drawCard(cv,draft);cv.toBlob(b=>{if(b)saveFile((draft.name||'card').replace(/[^\w-]+/g,'-')+'.png',b,()=>blobDownload('card.png',b))},'image/png')}

/* ---------- STORY ---------- */
let story={node:null};
const stT=id=>((STORY_T[LANG]||{})[id])||STORY_T.en[id];
const heroName=()=>S.name||(LANG==='en'?'Our hero':'?');
function scene(id){const n=D.STORY[id],g=D.shade(n.bg[1],.18);let stars='';for(let i=0;i<14;i++)stars+=`<circle cx="${(i*67)%400}" cy="${(i*41)%120}" r="${1+(i%3)*.6}" fill="#fff" opacity=".6"/>`;
 return `<svg viewBox="0 0 400 250" class="scene" aria-hidden="true"><defs><linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n.bg[0]}"/><stop offset="1" stop-color="${n.bg[1]}"/></linearGradient></defs><rect width="400" height="250" rx="24" fill="url(#sk${id})"/>${stars}<ellipse cx="200" cy="246" rx="230" ry="40" fill="${g}"/><g class="bob"><svg x="150" y="14" width="100" height="100" viewBox="0 0 100 100">${D.PROP[n.prop]}</svg></g><svg x="10" y="96" width="140" height="140" viewBox="0 0 100 100">${D.avInner(S.avatar)}</svg><svg x="228" y="52" width="176" height="176" viewBox="0 0 200 200">${D.monInner(D.DRAGON,{wings:1,grumpy:n.grumpy})}</svg></svg>`}
function renderStory(){const el=$('#s-story');
 const endStrip=`<h3>${ic('trophy')} ${esc(t('endings'))} ${S.endings.length}/6</h3><div class="ends">${D.ENDS.map(e=>`<span class="${S.endings.includes(e)?'':'lk'}" title="${esc(S.endings.includes(e)?stT(e)[2]:'?')}"><svg viewBox="0 0 100 100">${D.PROP[D.STORY[e].prop]}</svg></span>`).join('')}</div>`;
 if(!story.node){el.innerHTML=`<h2>${ic('book')} ${esc(t('heroWho'))}</h2><div class="avs">${[0,1,2,3,4,5].map(i=>`<button class="av ${S.avatar===i?'on':''}" data-av="${i}" aria-label="${i+1}">${D.avSVG(i)}</button>`).join('')}</div><label class="lbl" for="heroName">${esc(t('yourName'))}</label><div class="btns"><input id="heroName" maxlength="16" autocomplete="off"><button class="go" id="storyGo">${ic('play','flipx')} ${esc(t('start'))}</button></div>${endStrip}`;
  $('#heroName').value=S.name;say(t('introStory'));replayText=t('introStory');
  $$('#s-story [data-av]').forEach(b=>b.onclick=()=>{S.avatar=+b.dataset.av;save();$$('#s-story [data-av]').forEach(x=>x.classList.toggle('on',x===b));play('pop')});
  $('#storyGo').onclick=()=>{S.name=$('#heroName').value.trim().slice(0,16);save();story.node='start';renderStory()};return}
 const id=story.node,n=D.STORY[id],tx=stT(id),txt=tx[0].split('{n}').join(heroName());
 el.innerHTML=`<div class="page">${scene(id)}<p class="ptext" id="ptext"></p><div class="btns"><button class="tb" id="pReplay">${ic('speak')} ${esc(t('readMe'))}</button></div>${n.c?`<div class="choices">${n.c.map((to,i)=>`<button class="choice" data-to="${to}"><svg viewBox="0 0 100 100" aria-hidden="true">${D.PROP[n.cp[i]]}</svg><span>${esc(tx[1][i])}</span></button>`).join('')}</div>`:`<div style="text-align:center;margin-top:12px"><div class="endbadge">${ic('trophy')} ${esc(t('theEnd',{e:tx[2]}))}</div><div class="btns" style="justify-content:center"><button class="go" id="sAgain">${ic('again')} ${esc(t('playAgain'))}</button><button class="tb" id="sHome">${ic('home')}</button></div></div>`}${n.c?'':endStrip}</div>`;
 $('#ptext').textContent=txt;replayText=txt;say(txt);$('#pReplay').onclick=()=>say(txt);
 $$('#s-story [data-to]').forEach(b=>b.onclick=()=>{play('whoosh');say(b.textContent.trim());setTimeout(()=>{story.node=b.dataset.to;renderStory();window.scrollTo(0,0)},700)});
 if(!n.c){if(!S.endings.includes(id)){S.endings.push(id);addXP(25);addStars(3);setTimeout(()=>{play('fanfare');confetti()},300);checkBadges()}$('#sAgain').onclick=()=>{story.node='start';renderStory()};$('#sHome').onclick=()=>{story.node=null;go('home')}}}

/* ---------- SOUND LAB ---------- */
let recBuf=null,mediaRec=null,recT=null,curSrc=null,extras=[];
function renderSound(){$('#s-sound').innerHTML=`<div class="pads">${D.SB.map(([k,c,p])=>`<button class="pad" data-s="${k}" data-nosfx="1" style="--c:${c}" aria-label="${k}"><svg viewBox="0 0 24 24" class="i">${p}</svg></button>`).join('')}</div>
 <div class="vox"><h2>${ic('mic')} ${esc(t('voiceChanger'))}</h2><div class="recRow"><button class="rec" id="recBtn" data-nosfx="1" aria-label="${esc(t('record'))}">${ic('mic')}</button><button class="tb" id="blooVoice">${ic('music')} ${esc(t('blooSong'))}</button><canvas id="wave"></canvas></div>
 <div class="vfx">${D.VFX.map(([k,c,p])=>`<button class="vb" data-fx="${k}" data-nosfx="1" style="--c:${c}" aria-label="${esc(t('v_'+k))}"><svg viewBox="0 0 24 24" class="i">${p}</svg></button>`).join('')}</div>
 <p class="note">${ic('shield')}<span>${esc(t('voiceLocal'))}</span></p></div>`;
 $$('#s-sound .pad').forEach(b=>b.onclick=()=>{ac();SFX[b.dataset.s]();b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');S.sounds++;if(S.sounds%5===0){save();checkBadges()}});
 $('#recBtn').onclick=recToggle;$('#blooVoice').onclick=blooSong;
 $$('#s-sound .vb').forEach(b=>b.onclick=()=>playFx(b.dataset.fx));drawWave()}
async function recToggle(){ac();if(mediaRec&&mediaRec.state==='recording'){mediaRec.stop();return}
 if(canLive('microphone')&&window.MediaRecorder){try{const st=await navigator.mediaDevices.getUserMedia({audio:true});mediaRec=new MediaRecorder(st);const ch=[];mediaRec.ondataavailable=e=>ch.push(e.data);mediaRec.onstop=async()=>{clearTimeout(recT);st.getTracks().forEach(x=>x.stop());$('#recBtn')&&($('#recBtn').classList.remove('on'),$('#recBtn').innerHTML=ic('mic'));try{await loadAudio(await new Blob(ch).arrayBuffer())}catch(e){toast(t('oops'))}};mediaRec.start();$('#recBtn').classList.add('on');$('#recBtn').innerHTML=ic('stop');recT=setTimeout(()=>mediaRec&&mediaRec.state==='recording'&&mediaRec.stop(),8000);return}catch(e){}}
 $('#fAudio').click()}
$('#fAudio').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await loadAudio(await f.arrayBuffer())}catch(err){toast(esc(t('oops')))}};
async function loadAudio(ab){const c=ac();recBuf=await new Promise((res,rej)=>{const p=c.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)});drawWave();say(t('nowVoice'))}
async function blooSong(){const sr=22050,dur=2.4,oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,Math.floor(sr*dur),sr);[392,440,494,523,494,440,392].forEach((f,i)=>{const t0=i*.32,o=oc.createOscillator(),bp=oc.createBiquadFilter(),g=oc.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t0);o.frequency.linearRampToValueAtTime(f*1.03,t0+.15);bp.type='bandpass';bp.frequency.value=900;bp.Q.value=2;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.6,t0+.04);g.gain.linearRampToValueAtTime(0,t0+.3);o.connect(bp).connect(g).connect(oc.destination);o.start(t0);o.stop(t0+.32)});recBuf=await oc.startRendering();drawWave();say(t('blooSang'))}
function drawWave(){const cv=$('#wave');if(!cv)return;const dpr=devicePixelRatio||1,w=cv.clientWidth||300,h=90;cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,w,h);if(!recBuf){x.fillStyle='#2a3670';for(let i=0;i<w;i+=8)x.fillRect(i,h/2-2,5,4);return}const d=recBuf.getChannelData(0),n=Math.floor(w/6),step=Math.floor(d.length/n);for(let i=0;i<n;i++){let m=0;for(let j=0;j<step;j+=8)m=Math.max(m,Math.abs(d[i*step+j]||0));const bh=Math.max(4,m*h*.9);x.fillStyle=i%2?'#5fd4ff':'#3d8bff';rr(x,i*6,(h-bh)/2,4,bh,2);x.fill()}}
function stopAudio(){try{curSrc&&curSrc.stop()}catch(e){}extras.forEach(o=>{try{o.stop()}catch(e){}});extras=[];curSrc=null;if(mediaRec&&mediaRec.state==='recording')mediaRec.stop()}
function playFx(k){if(!recBuf){play('buzz');say(t('recFirst'));return}const c=ac();stopAudio();let buf=recBuf;if(k==='back'){buf=c.createBuffer(recBuf.numberOfChannels,recBuf.length,recBuf.sampleRate);for(let ch=0;ch<recBuf.numberOfChannels;ch++){const s=recBuf.getChannelData(ch),d=buf.getChannelData(ch);for(let i=0;i<s.length;i++)d[i]=s[s.length-1-i]}}
 const s=c.createBufferSource();s.buffer=buf;let node=s;
 if(k==='chip')s.playbackRate.value=1.75;
 if(k==='giant'){s.playbackRate.value=.62;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;s.connect(f);node=f}
 if(k==='robot'){const g=c.createGain();g.gain.value=0;const o=c.createOscillator();o.type='square';o.frequency.value=55;const og=c.createGain();og.gain.value=.9;o.connect(og).connect(g.gain);o.start();extras.push(o);s.connect(g);const d=c.createDelay();d.delayTime.value=.012;const fb=c.createGain();fb.gain.value=.5;g.connect(d);d.connect(fb).connect(d);const mix=c.createGain();g.connect(mix);d.connect(mix);node=mix}
 if(k==='alien'){s.playbackRate.value=1.2;const d=c.createDelay();d.delayTime.value=.01;const l=c.createOscillator();l.frequency.value=7;const lg=c.createGain();lg.gain.value=.006;l.connect(lg).connect(d.delayTime);l.start();extras.push(l);s.connect(d);const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=500;d.connect(f);node=f}
 if(k==='echo'){const d=c.createDelay(1);d.delayTime.value=.28;const fb=c.createGain();fb.gain.value=.45;const mix=c.createGain();s.connect(mix);s.connect(d);d.connect(fb).connect(d);d.connect(mix);node=mix}
 node.connect(master());s.start();curSrc=s;s.onended=()=>setTimeout(()=>{extras.forEach(o=>{try{o.stop()}catch(e){}});extras=[]},k==='echo'?2500:50);
 if(!S.fx.includes(k)){S.fx.push(k);save();checkBadges()}}

/* ---------- BADGES ---------- */
function renderBadges(){const lv=level(S.xp);
 $('#s-badges').innerHTML=`<div class="panel me">${D.avSVG(S.avatar,'avs1')}<div><div class="nm" style="font-size:30px">${esc(t('level',{n:lv}))} · ${esc(rankOf(lv))}</div><div style="color:var(--mute);font-weight:700">${S.xp} XP · ${esc(t('xpTo',{x:xpFor(lv+1)-S.xp}))} · ${ic('flame')} ${S.streak.count}</div></div></div>
 <div class="btns" style="margin-bottom:12px">${D.RANKS.map(([l,n])=>`<span class="pill" style="opacity:${lv>=l?1:.4}">${ic(lv>=l?'check':'lock')} ${esc(n)}</span>`).join('')}</div>
 <div class="badges">${BADGES.map((b,i)=>{const got=S.badges.includes(b[0]);const p=Object.values(D.SH)[i%11];return `<div class="bdg ${got?'':'lk'}"><svg viewBox="0 0 60 72" aria-hidden="true"><path d="M18 2h10l6 20h-10zM42 2H32l-6 20h10z" fill="${got?'#ff5a5f':'#2a3670'}"/><circle cx="30" cy="44" r="22" fill="${got?'#ffd23f':'#1d2856'}" stroke="${got?'#c99a00':'#2a3670'}" stroke-width="4"/><g transform="translate(18 32)"><path d="${p}" fill="${got?'#1a1030':'#2a3670'}"/></g></svg>${esc(b[1])}</div>`}).join('')}</div>`}

/* ---------- FRIENDS (pretend players; the real thing needs the server in the roadmap) ---------- */
const POOL=[{n:'ZoomyPanda88',cc:'ZA',av:2},{n:'GiggleComet12',cc:'BR',av:4},{n:'SnackWizard5',cc:'JP',av:1},{n:'MoonNoodle31',cc:'EG',av:3},{n:'BubbleTiger7',cc:'MX',av:0},{n:'SockRocket44',cc:'IN',av:5}];
const ADJ=['Cosmic','Zoomy','Giggle','Bubble','Sparkle','Thunder','Noodle','Pickle','Snack','Wobble'],ANI=['Otter','Panda','Comet','Yeti','Gecko','Moose','Llama','Rocket','Tiger','Wizard'];
function ensurePlayer(){if(!S.player){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let code='BLB-';for(let i=0;i<4;i++)code+=a[ri(a.length)];S.player={name:rnd(ADJ)+rnd(ANI)+(10+ri(89)),code};save()}}
function renderFriends(){ensurePlayer();const el=$('#s-friends');
 if(!M.settings.online){el.innerHTML=`<h2>${ic('users')} ${esc(t('friendsT'))}</h2><div class="panel" style="text-align:center">${D.blooSVG(activeHol())}<p class="ptext">${esc(t('onlineOff'))}</p><button class="tb" id="fParent">${ic('lock')} ${esc(t('nav_parent'))}</button></div>`;$('#fParent').onclick=()=>gate(()=>go('parent'));el.querySelector('svg.bloo').style.cssText='width:160px;height:160px';return}
 if(!S.friendsSeeded){S.friendsSeeded=1;S.friends=POOL.slice(0,3).map(p=>Object.assign({on:Math.random()<.7},p));setTimeout(()=>{if(!S.reqs.length&&M.settings.online){S.reqs.push({type:'trade',from:'GiggleComet12'});save();if(cur==='friends')renderFriends();play('ding')}},6000);save()}
 el.innerHTML=`<h2>${ic('users')} ${esc(t('friendsT'))}</h2><p class="demo">${esc(t('demoNote'))}</p>
 <div class="panel me">${D.avSVG(S.avatar,'avs1')}<div style="flex:1"><div style="color:var(--mute);font-weight:700">${esc(t('myName'))}</div><div class="fname">${esc(S.player.name)}</div><div style="color:var(--mute);font-weight:700;margin-top:4px">${esc(t('myCode'))}</div><div class="code">${esc(S.player.code)}</div></div></div>
 ${S.reqs.length?`<h3>${ic('bell')} ${esc(t('requests'))}</h3>${S.reqs.map((r,i)=>`<div class="req">${D.avSVG((POOL.find(p=>p.n===r.from)||{}).av||0,'')}<b style="flex:1;direction:ltr">${esc(t(r.type==='trade'?'wantsTrade':r.type==='challenge'?'wantsChallenge':'wantsJoin',{f:r.from}))}</b><button class="go" data-rq="${i}" data-ok="1">${ic('check')}</button><button class="tb" data-rq="${i}">${ic('x')}</button></div>`).join('')}`:''}
 <div class="panel"><div class="lbl">${ic('plus')} ${esc(t('addFriend'))}</div><div class="btns"><input id="fCode" maxlength="8" placeholder="BLB-XXXX" style="flex:1 1 160px;direction:ltr;text-transform:uppercase"><button class="go" id="fAdd">${ic('plus')}</button></div></div>
 <div class="panel">${S.friends.length?S.friends.map((f,i)=>`<div class="fr"><svg viewBox="0 0 100 100" class="fa">${D.avInner(f.av)}</svg><div><div class="fname"><span class="on1 ${f.on?'':'off1'}"></span>${esc(f.n)} <span class="cc">${esc(f.cc)}</span><span id="bub${i}"></span></div><div class="emotes" style="margin-top:6px">${Object.keys(D.EMO).map(k=>`<button class="emo" data-emo="${k}" data-f="${i}" aria-label="${k}"><svg viewBox="0 0 24 24" class="i">${D.EMO[k]}</svg></button>`).join('')}</div></div><div class="btns"><button class="tb" data-act="trade" data-f="${i}">${ic('swap')} ${esc(t('trade'))}</button><button class="tb" data-act="challenge" data-f="${i}">${ic('sword')} ${esc(t('challenge'))}</button><button class="tb" data-act="join" data-f="${i}">${ic('search')} ${esc(t('join'))}</button><button class="tb" data-act="report" data-f="${i}" aria-label="${esc(t('report'))}">${ic('flag')}</button><button class="tb" data-act="block" data-f="${i}" aria-label="${esc(t('block'))}">${ic('ban')}</button></div></div>`).join(''):`<div class="empty">${esc(t('noFriends'))}</div>`}</div>`;
 $('#fAdd').onclick=()=>{const v=$('#fCode').value.trim().toUpperCase();if(!/^BLB-[A-Z0-9]{4}$/.test(v)){play('buzz');$('#fCode').classList.add('shake');setTimeout(()=>$('#fCode')&&$('#fCode').classList.remove('shake'),500);return}gate(()=>{toast(ic('check')+' '+esc(t('reqSent')));say(t('reqSent'));setTimeout(()=>{const nf=POOL.find(p=>!S.friends.some(f=>f.n===p.n)&&!S.blocked.includes(p.n));if(nf){S.friends.push(Object.assign({on:true},nf));save();play('fanfare');say(t('friendAdded',{f:nf.n}));if(cur==='friends')renderFriends()}},2500)})};
 el.querySelectorAll('[data-rq]').forEach(b=>b.onclick=()=>{const r=S.reqs.splice(+b.dataset.rq,1)[0];save();if(b.dataset.ok){if(r.type==='trade')tradeFlow(r.from);else if(r.type==='challenge'){battleOpp=r.from;go('battle')}}else renderFriends()});
 el.querySelectorAll('[data-emo]').forEach(b=>b.onclick=()=>{const i=+b.dataset.f,f=S.friends[i];play('pop');const bb=$('#bub'+i);bb.innerHTML=`<span class="bubble"><svg viewBox="0 0 24 24" class="i">${D.EMO[b.dataset.emo]}</svg></span>`;if(f.on)setTimeout(()=>{if(!$('#bub'+i))return;play('ding');$('#bub'+i).innerHTML=`<span class="bubble" style="background:var(--cyan)"><svg viewBox="0 0 24 24" class="i">${D.EMO[rnd(Object.keys(D.EMO))]}</svg></span>`},1500)});
 el.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const f=S.friends[+b.dataset.f],a=b.dataset.act;
  if(a==='trade')tradeFlow(f.n);if(a==='challenge'){battleOpp=f.n;go('battle')}
  if(a==='join'){const c=questColor();play('fanfare');say(t('joined',{f:f.n,c:cword(c)}));toast(ic('users')+' '+esc(t('joined',{f:f.n,c:cword(c)})))}
  if(a==='report'){toast(ic('flag')+' '+esc(t('reported')));logErr('report '+f.n)}
  if(a==='block'){if(b.dataset.sure){S.blocked.push(f.n);S.friends.splice(+b.dataset.f,1);save();toast(esc(t('blocked')));renderFriends()}else{b.dataset.sure=1;b.classList.add('on');b.innerHTML=ic('ban')+' '+esc(t('block'))+'?'}}})}
function tradeFlow(fname){const dups=Object.entries(S.found).filter(([i,f])=>f.n>=2).map(([i])=>+i);
 if(!dups.length){play('buzz');say(t('needDoubles'));toast(esc(t('needDoubles')));return}
 modal(`<div class="mbox"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><h2>${ic('swap')} ${esc(t('pickTrade'))}</h2><div class="den">${dups.map(i=>`<button class="dslot got" data-give="${i}">${D.monSVG(D.MONS[i])}<span class="dn">${esc(D.MONS[i].name)} ×${S.found[i].n}</span></button>`).join('')}</div></div>`);say(t('pickTrade'));
 $$('#ov [data-give]').forEach(b=>b.onclick=()=>{const give=+b.dataset.give;const options=D.MONS.slice(0,D.BASE).map(m=>m.id).filter(i=>!S.found[i]);const get=options.length?rnd(options):rnd(D.MONS.slice(0,D.BASE)).id;
  modal(`<div class="mbox"><h2 style="justify-content:center">${ic('swap')} ${esc(t('trade'))}</h2><div class="arena"><div>${D.monSVG(D.MONS[give])}<b>${esc(D.MONS[give].name)}</b></div><div class="vs">${ic('swap')}</div><div>${D.monSVG(D.MONS[get])}<b>${esc(D.MONS[get].name)}</b><div style="color:var(--mute);direction:ltr">${esc(t('theyOffer',{f:fname}))}</div></div></div><div class="btns"><button class="go" id="tOk">${ic('check')} ${esc(t('confirm'))}</button><button class="tb" data-close>${ic('x')}</button></div></div>`);
  $('#tOk').onclick=()=>{$('#tOk').disabled=true;$('#tOk').textContent=t('waitConfirm',{f:fname});setTimeout(()=>{S.found[give].n--;const r=S.found[get];S.found[get]={n:(r?r.n:0)+1,first:r?r.first:today(),sp:r&&r.sp};S.trades++;addXP(20);save();play('trade');confetti();closeModal();toast(ic('swap')+' '+esc(t('tradeDone',{m:D.MONS[get].name})));say(t('tradeDone',{m:D.MONS[get].name}));checkBadges();if(cur==='friends')renderFriends()},1600)}})}

/* ---------- BATTLE ---------- */
let battleOpp=null,B=null;
function poolCards(){const list=S.cards.map(c=>clone(c));Object.keys(S.found).forEach(i=>list.push(Object.assign(monDraft(+i),{n:0})));if(list.length<3)[8,0,6].forEach(i=>list.push(Object.assign(monDraft(i),{name:D.MONS[i].name,starter:1})));return list}
async function cardCanvas(c){const cv=document.createElement('canvas');await drawCard(cv,c);return cv}
function renderBattle(){const el=$('#s-battle'),opp=battleOpp||'Bloo';
 if(!B||B.done){const pool=poolCards();B={opp,pool,pick:[],mine:[],theirs:[],score:[0,0],round:0,done:false};
  el.innerHTML=`<h2>${ic('sword')} ${esc(t('nav_battle'))}: <span style="direction:ltr">${esc(opp)}</span></h2><p class="ptext">${esc(t('pick3'))}</p><div class="hand" id="pool"></div><div class="btns" style="justify-content:center;margin-top:14px"><button class="go" id="bGo" disabled>${ic('sword')} ${esc(t('fight'))}</button></div>`;
  const box=$('#pool');pool.forEach((c,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',c.name);b.dataset.i=i;box.appendChild(b);cardCanvas(c).then(cv=>b.appendChild(cv));b.onclick=()=>{const k=B.pick.indexOf(i);if(k>=0)B.pick.splice(k,1);else if(B.pick.length<3)B.pick.push(i);play('pop');box.querySelectorAll('button').forEach(x=>x.classList.toggle('pick',B.pick.includes(+x.dataset.i)));$('#bGo').disabled=B.pick.length!==3}});
  $('#bGo').onclick=()=>{B.mine=B.pick.map(i=>B.pool[i]);const ids=D.MONS.slice(0,D.BASE).map(m=>m.id).sort(()=>Math.random()-.5).slice(0,3);B.theirs=ids.map(monDraft);B.used=[];B.tused=[];play('fanfare');battleRound()};return}
}
async function battleRound(){const el=$('#s-battle');el.innerHTML=`<h2>${ic('sword')} ${esc(t('round',{n:B.round+1}))} <span class="score" style="margin-inline-start:auto">${B.score[0]} : ${B.score[1]}</span></h2><div class="arena"><div class="slot" id="aMe"></div><div class="vs">VS</div><div class="slot" id="aThem"></div></div><div style="text-align:center" id="dice"></div><p class="ptext" style="text-align:center">${esc(t('tapCard'))}</p><div class="hand" id="hand"></div>`;say(t('tapCard'));
 const hand=$('#hand');for(let i=0;i<3;i++){const b=document.createElement('button');b.className=B.used.includes(i)?'used':'';b.disabled=B.used.includes(i);b.setAttribute('aria-label',B.mine[i].name);hand.appendChild(b);cardCanvas(B.mine[i]).then(cv=>b.appendChild(cv));b.onclick=()=>fight(i)}}
async function fight(i){B.used.push(i);$$('#hand button').forEach(b=>b.disabled=true);const left=[0,1,2].filter(k=>!B.tused.includes(k)),j=rnd(left);B.tused.push(j);const me=B.mine[i],th=B.theirs[j];
 $('#aMe').appendChild(await cardCanvas(me));$('#aThem').appendChild(await cardCanvas(th));play('dice');
 const d1=1+ri(6),d2=1+ri(6),p1=+me.atk+Math.round(me.def/2)+d1*5,p2=+th.atk+Math.round(th.def/2)+d2*5;
 $('#dice').innerHTML=`<span class="die roll">${d1}</span> <span class="die roll">${d2}</span><div class="score">${esc(t('power'))}: ${p1} · ${p2}</div>`;
 setTimeout(()=>{if(p1>p2){B.score[0]++;play('fanfare')}else if(p2>p1){B.score[1]++;play('dud')}else play('wobble');say(p1>p2?me.name+'!':p2>p1?th.name+'!':t('tie'));B.round++;
  setTimeout(()=>{if(B.round<3)battleRound();else battleEnd()},1700)},900)}
function battleEnd(){B.done=true;const [a,b]=B.score,win=a>b;S.battles++;if(win){S.wins++;addXP(30);addStars(5);confetti();play('level')}else{addXP(10);play(a===b?'wobble':'dud')}save();checkBadges();
 const msg=win?t('youWin'):a===b?t('tie'):t('youLose',{o:B.opp});$('#s-battle').innerHTML=`<div class="panel" style="text-align:center">${win?`<svg viewBox="0 0 100 100" width="150" class="bob">${D.STK.crown}</svg>`:D.blooSVG(activeHol())}<div class="nm">${esc(msg)}</div><div class="score">${a} : ${b}</div><div class="btns" style="justify-content:center;margin-top:12px"><button class="go" id="bAgain">${ic('again')} ${esc(t('playAgain'))}</button><button class="tb" id="bHome">${ic('home')}</button></div></div>`;const bl=$('#s-battle svg.bloo');if(bl)bl.style.cssText='width:160px;height:160px';say(msg);$('#bAgain').onclick=()=>{B=null;renderBattle()};$('#bHome').onclick=()=>{B=null;battleOpp=null;go('home')}}


/* ---------- prices: store tiers, adjusted per region. The real store shows its own local price. ---------- */
const PRICES={US:['USD',2.99,1.99],CA:['CAD',3.99,2.49],GB:['GBP',2.49,1.79],IE:['EUR',2.99,1.99],DE:['EUR',2.99,1.99],FR:['EUR',2.99,1.99],ES:['EUR',2.99,1.99],NL:['EUR',2.99,1.99],IT:['EUR',2.99,1.99],PT:['EUR',2.49,1.49],AU:['AUD',4.49,2.99],NZ:['NZD',4.99,2.99],ZA:['ZAR',34.99,19.99],NG:['NGN',1500,900],KE:['KES',249,149],EG:['EGP',59.99,34.99],IN:['INR',99,59],BR:['BRL',9.9,5.9],MX:['MXN',39,25],AR:['USD',1.49,0.99],CN:['CNY',12,8],JP:['JPY',400,250],KR:['KRW',3300,2200],SA:['SAR',9.99,5.99],AE:['AED',9.99,5.99],TR:['TRY',59.99,34.99],ID:['IDR',29000,15000],PH:['PHP',99,59],SG:['SGD',3.98,2.48],MY:['MYR',9.9,5.9]};
const price=i=>{const p=PRICES[REG]||PRICES.US;try{return new Intl.NumberFormat(navigator.language||'en',{style:'currency',currency:p[0]}).format(p[i])}catch(e){return p[0]+' '+p[i]}};
EXTRA.club="Blinkabloo Club (monthly)";EXTRA.clubDesc="Everything in Pro Creator, plus a new sticker and border pack every month, a monthly mystery case and bonus holiday monsters. Cancel any time.";EXTRA.perMonth="{p} / month";EXTRA.subTerms="Payment is charged to the parent's App Store or Google Play account. The plan renews automatically every month unless cancelled at least 24 hours before the end of the period. Manage or cancel in the store's account settings. No free-trial tricks, no in-game currency.";EXTRA.manageSub="Manage subscription";EXTRA.manageHow="To change or cancel: iPhone/iPad Settings > your name > Subscriptions, or Google Play > Profile > Payments and subscriptions > Subscriptions.";EXTRA.subActive="Club active until {d}.";EXTRA.oneTime="One-time unlock";EXTRA.cancelDemo="Cancel (demo)";
function proBox(){const sub=M.sub&&M.sub.until>Date.now();return `<div class="set pro" id="proBox"><div class="row"><b>${ic('star')} ${esc(t('proName'))} · ${esc(t('oneTime'))}</b><span class="price">${M.pro?ic('check'):esc(price(1))}</span></div><p>${esc(t('proDesc'))}</p>${M.pro?`<p>${esc(t('proHave'))}</p>`:`<div class="btns"><button class="go alt" id="buyPro">${esc(t('proBuy',{p:price(1)}))}</button></div>`}</div>
 <div class="set pro"><div class="row"><b>${ic('gift')} ${esc(t('club'))}</b><span class="price" style="font-size:30px">${esc(t('perMonth',{p:price(2)}))}</span></div><p>${esc(t('clubDesc'))}</p>${sub?`<p>${esc(t('subActive',{d:new Date(M.sub.until).toLocaleDateString()}))}</p><div class="btns"><button class="tb" id="manageSub">${ic('gear')} ${esc(t('manageSub'))}</button><button class="tb" id="cancelSub">${ic('x')} ${esc(t('cancelDemo'))}</button></div>`:`<div class="btns"><button class="go" id="buySub">${esc(t('perMonth',{p:price(2)}))}</button></div>`}<p style="font-size:13px">${esc(t('subTerms'))}</p><div class="btns"><button class="tb" id="restorePro">${ic('undo')} ${esc(t('restore'))}</button>${sub?'':`<button class="tb" id="manageSub">${ic('gear')} ${esc(t('manageSub'))}</button>`}</div><p>${esc(t('mockBuy'))}</p></div>`}
function bindPro(){const done=()=>{saveNow();play('level');confetti();renderParent()};
 if($('#buyPro'))$('#buyPro').onclick=()=>{M.pro=true;done()};
 if($('#buySub'))$('#buySub').onclick=()=>{M.sub={until:Date.now()+30*864e5};done()};
 if($('#cancelSub'))$('#cancelSub').onclick=()=>{M.sub=null;saveNow();renderParent()};
 $$('#manageSub').forEach(b=>b.onclick=()=>modal(`<div class="mbox"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><h2>${ic('gear')} ${esc(t('manageSub'))}</h2><p class="ptext">${esc(t('manageHow'))}</p></div>`));
 if($('#restorePro'))$('#restorePro').onclick=()=>toast(esc(t('mockBuy')))}

/* ---------- PARENT ZONE ---------- */
let deferredInstall=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
function seg(key,opts){return `<div class="seg" data-seg="${key}">${opts.map(([v,l])=>`<button aria-pressed="${M.settings[key]===v}" data-v='${JSON.stringify(v)}'>${esc(l)}</button>`).join('')}</div>`}
function tog(key,label,desc){return `<div class="set"><div class="row"><b>${esc(label)}</b><button class="sw2" role="switch" aria-checked="${!!M.settings[key]}" data-tog="${key}" aria-label="${esc(label)}"></button></div>${desc?`<p>${esc(desc)}</p>`:''}</div>`}
function renderParent(){const s=M.settings,mins=Math.round(S.today.secs/60);let kb=0;try{for(const k in localStorage)if(k.startsWith('bb-'))kb+=(localStorage.getItem(k)||'').length}catch(e){}
 $('#s-parent').innerHTML=`<div class="pz"><h2>${ic('shield')} ${esc(t('nav_parent'))}</h2>
 <div class="set"><b>${ic('clock')} ${esc(t('playToday',{m:mins}))}</b><p>${esc(t('limit'))}</p>${seg('limit',[[0,t('off')],[15,t('min',{n:15})],[30,t('min',{n:30})],[45,t('min',{n:45})],[60,t('min',{n:60})],[90,t('min',{n:90})]])}<p>${esc(t('breaks'))}</p>${seg('breakEvery',[[0,t('off')],[10,t('min',{n:10})],[20,t('min',{n:20})],[30,t('min',{n:30})]])}</div>
 <div class="set"><b>${ic('users')} ${esc(t('profiles'))}</b><div class="prof" style="margin-top:8px">${M.profiles.map(p=>`<button class="${p.id===M.cur?'on':''}" data-prof="${p.id}">${D.avSVG(p.avatar||0)}<span>${esc(p.name||'?')}</span></button>`).join('')}${M.profiles.length<4?`<button id="addKid">${ic('plus')}<span>${esc(t('addKid'))}</span></button>`:''}</div><p>${esc(t('yourName'))}</p><div class="btns"><input id="kidName" maxlength="16" style="flex:1 1 180px"></div><div class="avs" style="margin-top:10px">${[0,1,2,3,4,5].map(i=>`<button class="av ${S.avatar===i?'on':''}" data-pav="${i}">${D.avSVG(i)}</button>`).join('')}</div></div>
 <div class="set"><b>${ic('music')} ${esc(t('sfx'))}</b><div class="row"><span>${esc(t('volume'))}</span><input type="range" id="vol" min="0" max="1" step="0.05" style="flex:1 1 200px"></div></div>
 ${tog('sfx',t('sfx'))}${tog('voice',t('voice'))}<div class="set"><b>${esc(t('voiceSpeed'))}</b>${seg('rate',[[.8,t('slow')],[1,t('normal')],[1.2,t('fast')]])}</div>
 <div class="set"><b>${ic('globe')} ${esc(t('language'))}</b><div class="row"><select id="langSel"><option value="auto">${esc(t('auto'))}</option>${LANGS.map(([c,n])=>`<option value="${c}" ${s.lang===c?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
 <div class="set"><b>${ic('gift')} ${esc(t('holidaysT'))}</b><p>${esc(t('holAuto'))}</p>${Object.keys(D.HOLS).map(k=>`<div class="row" style="margin:6px 0"><span>${stk(D.STK_HOL[k][0],30)} ${esc(t('h_'+k))}</span><span class="btns"><button class="tb" data-prev="${k}">${esc(t('preview'))}</button><button class="sw2" role="switch" aria-checked="${holEnabled(k)}" data-hol="${k}" aria-label="${esc(t('h_'+k))}"></button></span></div>`).join('')}${PREVIEW?`<button class="tb" data-prev="">${ic('x')} ${esc(t('preview'))}</button>`:''}</div>
 <div class="set"><b>${ic('eye'in IC?'eye':'star')} ${esc(t('access'))}</b></div>${tog('captions',t('captions'))}${tog('motion',t('calm'))}${tog('bigText',t('bigText'))}${tog('contrast',t('contrast'))}
 ${tog('smartScan',t('smartScan'),t('smartDesc'))}${tog('safety',t('safetyT'))}${tog('notify',t('notify'),t('notifyDesc'))}
 ${tog('online',t('onlineT'),t('onlineDesc'))}
 ${s.online?`<div class="set"><b>${ic('users')} ${esc(t('account'))}</b>${S.friends.length?S.friends.map((f,i)=>`<div class="row"><span style="direction:ltr">${esc(f.n)} <span class="cc">${esc(f.cc)}</span></span><button class="tb" data-unf="${i}">${ic('ban')}</button></div>`).join(''):`<p>${esc(t('noFriends'))}</p>`}</div>`:''}
 ${proBox()}
 <div class="set"><b>${ic('save')} ${esc(t('backup'))}</b><p>${esc(t('backupDesc'))}</p><div class="btns"><button class="tb" id="bkCopy">${ic('copy')} ${esc(t('copyCode'))}</button><button class="tb" id="bkFile">${ic('save')} ${esc(t('saveFile'))}</button></div><textarea id="bkIn" rows="2" placeholder="${esc(t('pasteCode'))}" style="margin-top:10px"></textarea><div class="btns" style="margin-top:8px"><button class="go" id="bkRestore">${ic('undo')} ${esc(t('restoreT'))}</button></div><p>${esc(t('storage',{k:Math.round(kb/1024)}))}</p></div>
 <div class="set"><b>${esc(t('paper'))}</b>${seg('paper',[['auto',t('auto')],['a4','A4'],['letter','Letter']])}</div>
 <div class="set"><b>${ic('save')} ${esc(t('installApp'))}</b><p>${esc(t('installIOS'))}</p>${deferredInstall?`<button class="go" id="instBtn">${ic('save')} ${esc(t('installApp'))}</button>`:''}</div>
 <div class="set"><b>${ic('shield')} ${esc(t('privacy'))}</b><ul>${['p1','p2','p3','p4','p5'].map(k=>`<li>${esc(t(k))}</li>`).join('')}</ul><div class="btns" style="margin-top:8px"><button class="tb" id="legalBtn">${ic('book')} ${esc(t('legal'))}</button><button class="tb" id="crashBtn">${ic('flag')} ${esc(t('crashLog'))}</button></div><p>${esc(t('about'))}</p></div>
 <div class="set danger"><div class="btns"><button class="tb" id="resetBtn">${ic('again')} ${esc(t('reset'))}</button><button class="tb" id="wipeBtn">${ic('trash')} ${esc(t('deleteAll'))}</button></div></div></div>`;
 const P=$('#s-parent');$('#kidName').value=S.name;$('#vol').value=s.vol;
 P.querySelectorAll('[data-seg] button').forEach(b=>b.onclick=()=>{s[b.parentNode.dataset.seg]=JSON.parse(b.dataset.v);saveNow();renderParent()});
 P.querySelectorAll('[data-tog]').forEach(b=>b.onclick=()=>{const k=b.dataset.tog;s[k]=!s[k];if(k==='notify'&&s.notify&&window.Notification&&Notification.permission==='default'){try{Notification.requestPermission()}catch(e){}}saveNow();applyPrefs();renderParent()});
 P.querySelectorAll('[data-hol]').forEach(b=>b.onclick=()=>{const k=b.dataset.hol;s.hols[k]=!holEnabled(k);saveNow();applyTheme();renderParent()});
 P.querySelectorAll('[data-prev]').forEach(b=>b.onclick=()=>{PREVIEW=b.dataset.prev||null;applyTheme();renderParent();if(PREVIEW)say(t('holHere',{h:t('h_'+PREVIEW)}))});
 $('#vol').onchange=e=>{s.vol=+e.target.value;saveNow();play('ding')};
 $('#langSel').onchange=e=>{s.lang=e.target.value;saveNow();applyLang();renderParent();say(t('hiAnon'))};
 $('#kidName').onchange=e=>{S.name=e.target.value.trim().slice(0,16);saveNow();renderParent()};
 P.querySelectorAll('[data-pav]').forEach(b=>b.onclick=()=>{S.avatar=+b.dataset.pav;saveNow();renderParent()});
 P.querySelectorAll('[data-prof]').forEach(b=>b.onclick=()=>{saveNow();M.cur=b.dataset.prof;loadKid(M.cur);saveNow();B=null;story.node=null;draft=null;editIdx=-1;touchDay();updatePills();renderParent()});
 if($('#addKid'))$('#addKid').onclick=()=>{saveNow();const id='k'+Date.now().toString(36);M.profiles.push({id,name:'',avatar:M.profiles.length%6});M.cur=id;loadKid(id);S.avatar=M.profiles.length-1;S.onboarded=true;saveNow();touchDay();updatePills();renderParent()};
 P.querySelectorAll('[data-unf]').forEach(b=>b.onclick=()=>{const f=S.friends.splice(+b.dataset.unf,1)[0];S.blocked.push(f.n);saveNow();renderParent()});
 bindPro();
 $('#bkCopy').onclick=async()=>{try{await navigator.clipboard.writeText(await makeBackup());toast(ic('check')+' '+esc(t('copied')))}catch(e){$('#bkIn').value=await makeBackup();$('#bkIn').select();toast(esc(t('copied')))}};
 $('#bkFile').onclick=async()=>{const code=await makeBackup();const blob=new Blob([JSON.stringify({blinkabloo:1,code})],{type:'application/json'});saveFile('blinkabloo-backup-'+today()+'.json',blob,()=>blobDownload('blinkabloo-backup.json',blob))};
 $('#bkRestore').onclick=async()=>{let v=$('#bkIn').value.trim();try{if(v.startsWith('{'))v=JSON.parse(v).code;const data=await readBackup(v);if(!data||!data.kid)throw 0;Object.assign(S,clone(PDEF),data.kid);saveNow();play('fanfare');toast(ic('check')+' '+esc(t('restored')));updatePills();renderParent()}catch(e){play('buzz');toast(esc(t('badCode')))}};
 if($('#instBtn'))$('#instBtn').onclick=async()=>{deferredInstall.prompt();deferredInstall=null};
 $('#legalBtn').onclick=showLegal;$('#crashBtn').onclick=()=>{const l=store.get('bb-crash')||[];modal(`<div class="mbox" style="text-align:start"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><h2>${ic('flag')} ${esc(t('crashLog'))}</h2>${l.length?`<ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p>${esc(t('noCrash'))}</p>`}</div>`)};
 $('#resetBtn').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.innerHTML=ic('again')+' '+esc(t('resetSure'));return}const keep={name:S.name,avatar:S.avatar};S=Object.assign(clone(PDEF),keep,{onboarded:true});saveNow();touchDay();updatePills();renderParent()};
 $('#wipeBtn').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.innerHTML=ic('trash')+' '+esc(t('resetSure'));return}try{Object.keys(localStorage).filter(k=>k.startsWith('bb-')).forEach(k=>localStorage.removeItem(k))}catch(e){}toast(esc(t('deleted')));setTimeout(()=>location.reload(),900)};
}
async function gz(str,dir){const s=new Blob([str]).stream().pipeThrough(dir?new CompressionStream('gzip'):new DecompressionStream('gzip'));return new Response(s)}
async function makeBackup(){const json=JSON.stringify({v:1,kid:S});if(window.CompressionStream){const buf=new Uint8Array(await (await gz(json,1)).arrayBuffer());let bin='';for(let i=0;i<buf.length;i+=8192)bin+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));return 'BB1Z'+btoa(bin)}return 'BB1J'+btoa(unescape(encodeURIComponent(json)))}
async function readBackup(code){code=code.replace(/\s+/g,'');if(code.startsWith('BB1J'))return JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));if(code.startsWith('BB1Z')){const bin=atob(code.slice(4)),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const s=new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));return JSON.parse(await new Response(s).text())}return null}
function showLegal(){modal(`<div class="mbox" style="text-align:start;max-width:720px"><button class="ib xbtn" data-close aria-label="${esc(t('close'))}">${ic('x')}</button><h2>${ic('shield')} Privacy policy (draft)</h2>
<p><b>Short version:</b> Blinkabloo keeps everything on this device. We do not collect, sell or share children's personal information, and there are no ads, analytics or trackers.</p>
<ul><li><b>What stays on the device:</b> the child's first name or nickname, avatar, progress, cards (including card photos), settings and backups you create.</li><li><b>Camera:</b> used only to look at the colours of a scanned object for a moment. Scan photos are not stored or sent.</li><li><b>Microphone:</b> recordings stay in memory for the voice changer and are discarded when you leave the screen.</li><li><b>Location:</b> not used. Holidays are picked from the device's date and language settings.</li><li><b>Purchases:</b> handled by the App Store or Google Play behind a parental gate. We never see payment details.</li><li><b>Online play (off by default):</b> when a parent turns it on, the service stores only a random player name, avatar number, friend code, friend list and trade history. No real names, photos, chat or location. A parent approves every friend.</li><li><b>Your rights:</b> delete everything any time from Grown-ups, then Delete all data. For online play, deleting also removes the server record.</li></ul>
<p>Designed with COPPA (US), GDPR-K / UK Age Appropriate Design Code and POPIA (South Africa) in mind. Have a lawyer review this text before release.</p>
<h2>${ic('book')} Terms of use (draft)</h2><ul><li>For families. A parent or guardian sets up the app and manages purchases and online play.</li><li>Be kind: no sharing personal details, no trading outside the app. Report or block anyone who makes you uncomfortable.</li><li>Pro Creator is a one-time purchase. No subscriptions, no loot boxes, no ads.</li><li>All monsters and art in Blinkabloo are original.</li></ul></div>`)}

/* ---------- prefs, timers, streak ---------- */
function applyPrefs(){const r=document.documentElement;r.classList.toggle('calm',!!M.settings.motion);r.style.fontSize=M.settings.bigText?'19px':'';document.body.style.fontSize=M.settings.bigText?'19px':'';r.style.setProperty('--mute',M.settings.contrast?'#dfe7ff':'#a9b8e6');r.style.setProperty('--line',M.settings.contrast?'#5f78d6':'#26357a');if(MG)MG.gain.value=M.settings.vol}
function applyLang(){LANG=pickLang();const r=document.documentElement;r.lang=LANG;r.dir=(LANGS.find(l=>l[0]===LANG)||[])[2]?'rtl':'ltr';$('#homeBtn').setAttribute('aria-label',t('home'));$('#replay').setAttribute('aria-label',t('sayAgain'))}
function touchDay(){const td=today();if(S.today.date!==td)S.today={date:td,secs:0};if(S.streak.last!==td){const y=new Date();y.setDate(y.getDate()-1);S.streak.count=S.streak.last===fmt(y)?S.streak.count+1:1;S.streak.last=td}save()}
let locked=false,playSecs=0;
setInterval(()=>{if(document.hidden||locked)return;if(S.today.date!==today())touchDay();S.today.secs++;playSecs++;if(S.today.secs%15===0)save();const lim=M.settings.limit*60;if(lim&&S.today.secs>=lim)sleepTime();else if(M.settings.breakEvery&&playSecs>=M.settings.breakEvery*60)wiggleBreak()},1000);
function wiggleBreak(){playSecs=0;stopCam();let n=20;modal(`<div class="mbox"><div class="wig" style="width:180px;margin:0 auto">${D.blooSVG(activeHol())}</div><p class="ptext">${esc(t('wiggle'))}</p><div class="ring" id="brkN">${n}</div><button class="go" id="brkDone" disabled>${ic('check')} ${esc(t('backToPlay'))}</button></div>`);say(t('wiggle'));play('boing');
 const iv=setInterval(()=>{n--;const e=$('#brkN');if(!e){clearInterval(iv);return}e.textContent=n;if(n<=0){clearInterval(iv);$('#brkDone').disabled=false;play('ding')}},1000);$('#brkDone').onclick=()=>{closeModal();if(cur==='scan')startCam()};
 if(M.settings.notify&&document.hidden&&window.Notification&&Notification.permission==='granted'){try{new Notification('Blinkabloo',{body:t('wiggle')})}catch(e){}}}
function sleepTime(){if(locked)return;locked=true;stopCam();stopAudio();modal(`<div class="mbox gate"><div style="width:180px;margin:0 auto">${D.blooSVG(activeHol())}</div><p class="ptext">${esc(t('sleepy'))}</p><button class="tb" id="more15">${ic('lock')} ${esc(t('more15'))}</button></div>`);say(t('sleepy'));
 $('#more15').onclick=()=>gate(()=>{S.today.secs=Math.max(0,M.settings.limit*60-900);locked=false;save()})}
window.addEventListener('offline',()=>toast(ic('wifi')+' '+esc(t('offline'))));

/* ---------- onboarding + tutorial ---------- */
function onboard(){modal(`<div class="mbox"><div style="width:220px;margin:0 auto">${D.blooSVG(activeHol())}</div><div style="max-width:340px;margin:0 auto">${D.logoSVG('logo')}</div><p class="ptext">${esc(t('tagline'))}</p><div class="btns"><button class="go" id="w1" style="font-size:26px;min-height:80px;padding:10px 40px">${ic('play','flipx')} ${esc(t('letsGo'))}</button></div><p class="note" style="justify-content:center">${ic('shield')}<span>${esc(t('p4'))}</span></p><select id="wLang" aria-label="${esc(t('language'))}"><option value="auto">${ic?'':''}${esc(t('language'))}: ${esc(t('auto'))}</option>${LANGS.map(([c,n])=>`<option value="${c}" ${M.settings.lang===c?'selected':''}>${esc(n)}</option>`).join('')}</select></div>`);
 $('#wLang').onchange=e=>{M.settings.lang=e.target.value;saveNow();applyLang();onboard()};
 $('#w1').onclick=()=>{ac();play('fanfare');say(t('welcome')+' '+t('pickFace'));
  modal(`<div class="mbox"><h2 style="justify-content:center">${esc(t('pickFace'))}</h2><div class="avs">${[0,1,2,3,4,5].map(i=>`<button class="av ${S.avatar===i?'on':''}" data-av="${i}" aria-label="${i+1}">${D.avSVG(i)}</button>`).join('')}</div><label class="lbl" for="wName">${esc(t('yourName'))}</label><input id="wName" maxlength="16" autocomplete="off"><div class="btns"><button class="go" id="w2">${ic('check')} ${esc(t('ok'))}</button></div></div>`);
  $$('#ov [data-av]').forEach(b=>b.onclick=()=>{S.avatar=+b.dataset.av;$$('#ov [data-av]').forEach(x=>x.classList.toggle('on',x===b));play('pop')});
  $('#w2').onclick=()=>{S.name=$('#wName').value.trim().slice(0,16);S.onboarded=true;saveNow();tutorial(0)}}}
function tutorial(step){const steps=[['camera','tut1'],['grid','tut2'],['gear','tut3']];if(step>=steps.length){closeModal();go('home');say(S.name?t('hiName',{n:S.name}):t('hiAnon'));return}
 const [i,k]=steps[step];modal(`<div class="mbox"><div class="tic" style="--c:${['#3d8bff','#5fd4ff','#ffd23f'][step]};margin:0 auto 10px">${ic(i)}</div><p class="ptext">${esc(t(k))}</p>${step===0?`<p class="note">${ic('camera')}<span>${esc(t('permCam'))}</span></p><p class="note">${ic('mic')}<span>${esc(t('permMic'))}</span></p>`:''}<div class="btns">${[0,1,2].map(j=>`<span class="sw" style="width:14px;height:14px;border:0;background:${j===step?'var(--cyan)':'#2a3670'}"></span>`).join('')}</div><div class="btns"><button class="go" id="tNext">${ic('play','flipx')} ${esc(t('ok'))}</button></div></div>`);say(t(k));$('#tNext').onclick=()=>tutorial(step+1)}

/* ---------- start ---------- */
applyLang();applyPrefs();applyTheme();touchDay();updatePills();go('home',{quiet:1});
(()=>{const sp=$('#splash');if(!sp)return;$('#splashBloo').innerHTML=D.blooSVG(activeHol(),'');$('#splashLogo').innerHTML=D.logoSVG('logo')+`<div class="tl" style="text-align:center">${esc(t('tagline'))}</div>`;const q=calm()||matchMedia('(prefers-reduced-motion: reduce)').matches;let done_=0;const fin=()=>{if(done_++)return;sp.classList.add('out');setTimeout(()=>sp.remove(),700);if(!S.onboarded)setTimeout(onboard,250)};(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>setTimeout(fin,q?200:1900));sp.onclick=fin})();
if('serviceWorker' in navigator&&!inFrame&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__bb={go,S:()=>S,M:()=>M,outcome,t};
}
