const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
(function(){const y=$('#yr');if(y)y.textContent=new Date().getFullYear()})();

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
$$('.rv').forEach(el=>io.observe(el));

/* toast */
let _tt;function toast(m){$('#toastT').textContent=m;$('#toast').classList.add('show');clearTimeout(_tt);_tt=setTimeout(()=>$('#toast').classList.remove('show'),2200)}

/* sliding segmented toggle */
function initSeg(seg){
  if(seg.querySelector('.ind'))return;
  const ind=document.createElement('span');ind.className='ind';ind.innerHTML='<i></i>';seg.prepend(ind);
  const pos=(anim,btn)=>{
    const on=btn||seg.querySelector('button.on');if(!on||!on.offsetWidth)return;
    if(!anim)ind.style.transition='none';
    ind.style.width=on.offsetWidth+'px';ind.style.transform='translateX('+on.offsetLeft+'px)';
    if(!anim){void ind.offsetWidth;ind.style.transition=''}
  };
  pos(false);new ResizeObserver(()=>pos(false)).observe(seg);
  seg.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;pos(true,b);
    const i=ind.firstChild;i.classList.remove('wob');void i.offsetWidth;i.classList.add('wob');
  });
}
function bindSeg(seg,cb){
  seg.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    seg.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');cb(b.dataset.v);
  });
}
function setSeg(seg,v){seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))}

/* ---------- canvas helpers ---------- */
const SIZES=[16,32,48,64,180,192,512];
const NAMES={16:'favicon-16x16.png',32:'favicon-32x32.png',48:'favicon-48x48.png',64:'favicon-64x64.png',180:'apple-touch-icon.png',192:'android-chrome-192x192.png',512:'android-chrome-512x512.png'};
function shapePath(ctx,s,shape){
  const r=shape==='circle'?s/2:shape==='rounded'?s*.22:0;
  ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(s-r,0);ctx.arcTo(s,0,s,r,r);ctx.lineTo(s,s-r);ctx.arcTo(s,s,s-r,s,r);
  ctx.lineTo(r,s);ctx.arcTo(0,s,0,s-r,r);ctx.lineTo(0,r);ctx.arcTo(0,0,r,0,r);ctx.closePath();
}
function makeMaster(size,shape,bg,draw){
  const c=document.createElement('canvas');c.width=c.height=size;
  const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  x.save();shapePath(x,size,shape);x.clip();
  if(bg&&bg!=='transparent'){x.fillStyle=bg;x.fillRect(0,0,size,size)}
  draw(x,size);x.restore();return c;
}
function scaled(master,size){
  if(size===master.width)return master;
  let cur=master;
  while(cur.width/2>size){
    const n=document.createElement('canvas');n.width=n.height=Math.max(size,Math.round(cur.width/2));
    const g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cur,0,0,n.width,n.height);cur=n;
  }
  const f=document.createElement('canvas');f.width=f.height=size;
  const g=f.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cur,0,0,size,size);return f;
}
function genUrls(master){const u={};SIZES.forEach(s=>{u[s]=scaled(master,s).toDataURL('image/png')});return u}

/* ---------- colour helpers + picker ---------- */
function normHex(v){
  v=(v||'').trim().replace(/^#/,'');
  if(/^[0-9a-f]{3}$/i.test(v))v=v.split('').map(c=>c+c).join('');
  return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():null;
}
function lum(h){const n=parseInt(h.slice(1),16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255}
function hsl2hex(h,s,l){
  s/=100;l/=100;const a=s*Math.min(l,1-l);
  const f=n=>{const k=(n+h/30)%12;const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0')};
  return('#'+f(0)+f(8)+f(4)).toUpperCase();
}
function colorPicker(root,init,cb){
  root.innerHTML='<div class="pickrow"><input type="text" class="inp hex" maxlength="7" spellcheck="false" aria-label="Hex colour"><label class="cust" title="Custom colour"><input type="color"></label></div><div class="pal"><div class="pg"></div><div class="pgr"></div></div>';
  const hex=root.querySelector('.hex'),nat=root.querySelector('input[type=color]'),pg=root.querySelector('.pg'),pgr=root.querySelector('.pgr');
  for(let r=0;r<8;r++)for(let c=0;c<12;c++){
    const b=document.createElement('button');b.type='button';const col=hsl2hex(c*30,100,88-r*9);b.style.background=col;b.dataset.c=col;b.title=col;pg.appendChild(b);
  }
  for(let r=0;r<8;r++){const b=document.createElement('button');b.type='button';const v=Math.round(255-r*255/7);const col='#'+[v,v,v].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();b.style.background=col;b.dataset.c=col;b.title=col;pgr.appendChild(b)}
  let cur=init;
  function paint(){hex.value=cur;hex.style.background=cur;hex.style.color=lum(cur)>.6?'#111':'#fff';nat.value=cur.toLowerCase()}
  function set(v,silent){const h=normHex(v);if(!h)return;cur=h;paint();if(!silent)cb(cur)}
  root.addEventListener('click',e=>{const b=e.target.closest('.pal button');if(b)set(b.dataset.c)});
  hex.addEventListener('input',()=>{const h=normHex(hex.value);if(h){cur=h;hex.style.background=h;hex.style.color=lum(h)>.6?'#111':'#fff';nat.value=h.toLowerCase();cb(cur)}});
  hex.addEventListener('blur',paint);
  nat.addEventListener('input',()=>set(nat.value));
  paint();return{set,get:()=>cur};
}

/* ---------- download helpers ---------- */
const bytes=url=>{const b=atob(url.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
const _T=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=-1;for(let i=0;i<b.length;i++)c=_T[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0};
function makeZip(files){
  const enc=new TextEncoder(),parts=[],cd=[];let off=0;
  for(const f of files){
    const n=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;
    const lh=new DataView(new ArrayBuffer(30));
    lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(12,0x21,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,n.length,true);
    parts.push(new Uint8Array(lh.buffer),n,f.data);
    const ch=new DataView(new ArrayBuffer(46));
    ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,n.length,true);ch.setUint32(42,off,true);
    cd.push(new Uint8Array(ch.buffer),n);off+=30+n.length+sz;
  }
  let cs=0;cd.forEach(p=>cs+=p.length);
  const e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'});
}
function makeIco(list){
  const n=list.length,h=new DataView(new ArrayBuffer(6+16*n));
  h.setUint16(2,1,true);h.setUint16(4,n,true);let off=6+16*n;
  list.forEach((it,i)=>{const o=6+16*i;h.setUint8(o,it.s);h.setUint8(o+1,it.s);h.setUint16(o+4,1,true);h.setUint16(o+6,32,true);h.setUint32(o+8,it.d.length,true);h.setUint32(o+12,off,true);off+=it.d.length});
  return new Blob([h.buffer,...list.map(i=>i.d)],{type:'image/x-icon'});
}

/* ---------- head code ---------- */
const kb=u=>(Math.round(u.length*.75/102.4)/10)+' KB';
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function buildCode(urls,full,mode){
  const U=s=>full?urls[s]:urls[s].slice(0,44)+'…['+kb(urls[s])+']';
  if(mode==='inline')return['<!-- Perfect Icon : favicon -->','<link rel="icon" type="image/png" sizes="32x32" href="'+U(32)+'">','<link rel="icon" type="image/png" sizes="192x192" href="'+U(192)+'">','<link rel="apple-touch-icon" sizes="180x180" href="'+U(180)+'">'].join('\n');
  return['<!-- Perfect Icon : favicon -->','<link rel="icon" type="image/x-icon" href="/favicon.ico">','<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">','<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">','<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">','<link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png">','<link rel="icon" type="image/png" sizes="512x512" href="/android-chrome-512x512.png">','<link rel="manifest" href="/site.webmanifest">'].join('\n');
}
function highlight(code){
  return code.split('\n').map(l=>{
    if(l.startsWith('<!--'))return'<span class="a">'+esc(l)+'</span>';
    return esc(l).replace(/(\w+)="([^"]*)"/g,'<span class="a">$1=</span><span class="v">"$2"</span>').replace(/^(&lt;link)/,'<span class="c">$1</span>');
  }).join('\n');
}

/* ---------- output panel wiring (code box, copy, downloads) ---------- */
function bindOutput(opt){
  /* opt.urls() -> data-url map | null ; opt.extra() -> extra zip files [{name,data}] */
  let mode='inline';
  const box=$('#codeBox');
  function renderCode(){
    const u=opt.urls();if(!u||!box)return;
    box.innerHTML=highlight(buildCode(u,false,mode));
    $('#codeNote').innerHTML=mode==='inline'
      ?'<b>No files needed.</b> The full Base64 icon is copied to your clipboard (the preview above is shortened). Paste it inside <b>&lt;head&gt;</b>.'
      :'Upload the files from the <b>ZIP</b> to your website\'s <b>root folder</b>, then paste this code inside <b>&lt;head&gt;</b>.';
  }
  bindSeg($('#codeMode'),v=>{mode=v;renderCode()});
  $('#copyBtn').addEventListener('click',async()=>{
    const u=opt.urls();if(!u)return;const text=buildCode(u,true,mode);
    try{await navigator.clipboard.writeText(text)}catch(_){const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()}
    const sp=$('#copyBtn span');sp.textContent='Copied!';toast('Code copied — paste it inside <head>');setTimeout(()=>sp.textContent='Copy code',1800);
  });
  const icoBlob=u=>makeIco([16,32,48].map(s=>({s,d:bytes(u[s])})));
  $$('[data-act=ico]').forEach(b=>b.addEventListener('click',()=>{const u=opt.urls();if(!u)return;save(icoBlob(u),'favicon.ico');toast('Downloaded favicon.ico')}));
  $$('[data-act=zip]').forEach(b=>b.addEventListener('click',async()=>{
    const u=opt.urls();if(!u)return;const enc=new TextEncoder();
    const files=SIZES.map(s=>({name:NAMES[s],data:bytes(u[s])}));
    files.push({name:'favicon.ico',data:new Uint8Array(await icoBlob(u).arrayBuffer())});
    files.push({name:'site.webmanifest',data:enc.encode(JSON.stringify({name:'',short_name:'',icons:[{src:'/android-chrome-192x192.png',sizes:'192x192',type:'image/png'},{src:'/android-chrome-512x512.png',sizes:'512x512',type:'image/png'}],theme_color:'#FF7A00',background_color:'#FFFFFF',display:'standalone'},null,2))});
    files.push({name:'install-code.html',data:enc.encode(buildCode(u,true,'files')+'\n')});
    (opt.extra?opt.extra():[]).forEach(f=>files.push(f));
    save(makeZip(files),opt.zipName||'perfect-icon-favicons.zip');toast('Favicon pack downloaded');
  }));
  const pn=$('#pngs');
  if(pn){
    pn.innerHTML=SIZES.map(s=>'<button data-s="'+s+'">PNG '+s+'</button>').join('');
    pn.addEventListener('click',e=>{const b=e.target.closest('button');const u=opt.urls();if(!b||!u)return;const s=+b.dataset.s;save(new Blob([bytes(u[s])],{type:'image/png'}),NAMES[s]);toast('Downloaded '+NAMES[s])});
  }
  return{renderCode};
}
function setPageFavicon(u){const f=$('#siteFavicon');if(f){f.type='image/png';f.href=u}}
function nextFrame(fn){let r;return()=>{cancelAnimationFrame(r);r=requestAnimationFrame(fn)}}
$$('.seg').forEach(initSeg);


/* ---------- fonts ---------- */
const W=(...a)=>a;
const FONTS={
 'Lexend One':{w:[400]},'Inter':{w:[400,500,600,700,800,900],i:1},'Roboto':{w:[400,500,700,900],i:1},'Roboto Slab':{w:[400,500,600,700,800,900]},
 'Poppins':{w:[400,500,600,700,800,900],i:1},'Montserrat':{w:[400,500,600,700,800,900],i:1},'Open Sans':{w:[400,500,600,700,800],i:1},'Lato':{w:[400,700,900],i:1},
 'Playfair Display':{w:[400,500,600,700,800,900],i:1},'Merriweather':{w:[400,700,900],i:1},'Oswald':{w:[400,500,600,700]},'Bebas Neue':{w:[400]},
 'Raleway':{w:[400,500,600,700,800,900],i:1},'Nunito':{w:[400,500,600,700,800,900],i:1},'Rubik':{w:[400,500,600,700,800,900],i:1},'Work Sans':{w:[400,500,600,700,800,900],i:1},
 'Source Serif 4':{w:[400,500,600,700,800,900],i:1},'Bricolage Grotesque':{w:[400,500,600,700,800]},'Space Grotesk':{w:[400,500,600,700]},'DM Serif Display':{w:[400],i:1},
 'Pacifico':{w:[400]},'Lobster':{w:[400]},'Caveat':{w:[400,500,600,700]},'Permanent Marker':{w:[400]},'Righteous':{w:[400]},'Fredoka':{w:[400,500,600,700]},
 'Anton':{w:[400]},'Archivo Black':{w:[400]},'Abril Fatface':{w:[400]},'Press Start 2P':{w:[400]},'Orbitron':{w:[400,500,600,700,800,900]},
 'JetBrains Mono':{w:[400,500,600,700,800],i:1},'Fira Code':{w:[400,500,600,700]},'Courier Prime':{w:[400,700],i:1}
};
const WN={400:'Regular',500:'Medium',600:'SemiBold',700:'Bold',800:'ExtraBold',900:'Black'};
const fontLoaded={};
function fontUrl(n){
  const f=FONTS[n],fam=n.replace(/ /g,'+');let q='';
  if(f.i){const t=[];[0,1].forEach(i=>f.w.forEach(w=>t.push(i+','+w)));q=':ital,wght@'+t.join(';')}
  else if(!(f.w.length===1&&f.w[0]===400))q=':wght@'+f.w.join(';');
  return'https://fonts.googleapis.com/css2?family='+fam+q+'&display=swap';
}
function loadFontCss(n){
  if(fontLoaded[n])return fontLoaded[n];
  fontLoaded[n]=new Promise(res=>{
    const l=document.createElement('link');l.rel='stylesheet';l.href=fontUrl(n);
    l.onload=()=>res(true);l.onerror=()=>res(false);document.head.appendChild(l);setTimeout(()=>res(false),6000);
  });
  return fontLoaded[n];
}
async function ensureFont(n,w,it,text){
  const ok=await loadFontCss(n);
  try{await Promise.race([document.fonts.load((it?'italic ':'')+w+' 64px "'+n+'"',text||'A'),new Promise(r=>setTimeout(r,4000))])}catch(_){}
  return ok;
}

/* ---------- state ---------- */
const S={text:'P',font:'Lexend One',wt:400,it:false,size:300,fc:'#FFFFFF',bg:'#FF7A00',transparent:false,shape:'rounded'};
let URLS=null;

const ffSel=$('#ff'),fvSel=$('#fv');
ffSel.innerHTML=Object.keys(FONTS).map(n=>'<option>'+n+'</option>').join('');
function fillVariants(keepWt,keepIt){
  const f=FONTS[S.font];let opts=[];
  [0,1].forEach(i=>{if(i&&!f.i)return;f.w.forEach(w=>opts.push({w,i,label:(WN[w]||'')+' '+w+' '+(i?'Italic':'Normal')}))});
  fvSel.innerHTML=opts.map(o=>'<option value="'+o.w+'|'+o.i+'">'+o.label+'</option>').join('');
  let pick=opts.find(o=>o.w===keepWt&&!!o.i===keepIt)||opts.find(o=>o.w===400&&!o.i)||opts.find(o=>!o.i)||opts[0];
  fvSel.value=pick.w+'|'+pick.i;S.wt=pick.w;S.it=!!pick.i;
}
ffSel.value=S.font;fillVariants(400,false);

/* ---------- drawing ---------- */
function drawText(x,size){
  const t=S.text||' ';let fs=S.size*size/512;
  const setF=()=>{x.font=(S.it?'italic ':'')+S.wt+' '+fs+'px "'+S.font+'", sans-serif'};
  x.fillStyle=S.fc;x.textAlign='center';x.textBaseline='alphabetic';setF();
  let m=x.measureText(t),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
  const max=size*.94;
  if(w>max){fs*=max/w;setF();m=x.measureText(t)}
  const asc=m.actualBoundingBoxAscent,desc=m.actualBoundingBoxDescent;
  const cx=size/2-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2;
  const cy=size/2+(asc-desc)/2;
  x.fillText(t,cx,cy);
}
let token=0;
async function render(){
  const my=++token;
  $('#fl').textContent='Loading font…';
  await ensureFont(S.font,S.wt,S.it,S.text);
  if(my!==token)return;
  $('#fl').textContent='';
  const m=makeMaster(512,S.shape,S.transparent?'transparent':S.bg,drawText);
  const c=$('#bigPv').getContext('2d');c.clearRect(0,0,512,512);c.drawImage(m,0,0);
  URLS=genUrls(m);
  [16,32,48,64,180].forEach(s=>{const e=$('#p'+s);if(e)e.src=URLS[s]});
  $('#hp48').src=URLS[48];$('#hp32').src=URLS[32];$('#hp16').src=URLS[16];
  $('#tabIco').src=URLS[32];setPageFavicon(URLS[32]);
  out.renderCode();
}
const update=nextFrame(render);

const out=bindOutput({urls:()=>URLS,zipName:'perfect-icon-text-favicons.zip'});

/* ---------- controls ---------- */
$('#tx').addEventListener('input',e=>{S.text=e.target.value;update()});
bindSeg($('#shSeg'),v=>{S.shape=v;update()});
ffSel.addEventListener('change',()=>{S.font=ffSel.value;fillVariants(S.wt,S.it);update()});
fvSel.addEventListener('change',()=>{const[w,i]=fvSel.value.split('|');S.wt=+w;S.it=i==='1';update()});
const fsEl=$('#fs');
function fsUI(){$('#fsV').textContent=fsEl.value+' px';fsEl.style.setProperty('--p',((fsEl.value-60)/460*100)+'%')}
fsEl.addEventListener('input',()=>{S.size=+fsEl.value;fsUI();update()});fsUI();
const fcP=colorPicker($('#fcPick'),S.fc,v=>{S.fc=v;update()});
const bgP=colorPicker($('#bgPick'),S.bg,v=>{S.bg=v;S.transparent=false;$('#bgT').classList.remove('on');update()});
$('#bgT').addEventListener('click',()=>{S.transparent=!S.transparent;$('#bgT').classList.toggle('on',S.transparent);update()});

/* ---------- share (state in URL hash) ---------- */
function stateToHash(){
  const p=new URLSearchParams({t:S.text,f:S.font,w:S.wt,i:S.it?1:0,s:S.size,c:S.fc.slice(1),b:S.bg.slice(1),x:S.transparent?1:0,sh:S.shape});
  return'#'+p.toString();
}
function hashToState(){
  if(!location.hash||location.hash.length<3)return;
  const p=new URLSearchParams(location.hash.slice(1));
  if(p.has('t'))S.text=p.get('t').slice(0,4);
  if(p.has('f')&&FONTS[p.get('f')])S.font=p.get('f');
  S.wt=+p.get('w')||400;S.it=p.get('i')==='1';
  if(p.has('s'))S.size=Math.min(520,Math.max(60,+p.get('s')||300));
  if(p.has('c')&&normHex(p.get('c')))S.fc=normHex(p.get('c'));
  if(p.has('b')&&normHex(p.get('b')))S.bg=normHex(p.get('b'));
  S.transparent=p.get('x')==='1';
  if(['square','rounded','circle'].includes(p.get('sh')))S.shape=p.get('sh');
  $('#tx').value=S.text;ffSel.value=S.font;fillVariants(S.wt,S.it);fsEl.value=S.size;fsUI();
  fcP.set(S.fc,true);bgP.set(S.bg,true);setSeg($('#shSeg'),S.shape);
  $('#bgT').classList.toggle('on',S.transparent);
  $$('.seg').forEach(s=>{const o=s.querySelector('.ind');if(o){const on=s.querySelector('button.on');o.style.transition='none';o.style.width=on.offsetWidth+'px';o.style.transform='translateX('+on.offsetLeft+'px)';void o.offsetWidth;o.style.transition=''}});
}
$('#shareBtn').addEventListener('click',async()=>{
  const url=location.href.split('#')[0]+stateToHash();
  history.replaceState(null,'',stateToHash());
  try{await navigator.clipboard.writeText(url)}catch(_){const t=document.createElement('textarea');t.value=url;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()}
  toast('Share link copied');
});
hashToState();
render();
