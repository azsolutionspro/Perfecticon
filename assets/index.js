(function(){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  $('#yr').textContent=new Date().getFullYear();

  /* ---------- reveal on scroll ---------- */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  $$('.rv').forEach(el=>io.observe(el));

  /* ---------- logo protection (no select / drag / right-click) ---------- */
  ['contextmenu','dragstart','selectstart','copy'].forEach(ev=>{
    document.querySelectorAll('.logo-wrap').forEach(el=>el.addEventListener(ev,e=>e.preventDefault()));
  });

  /* ---------- toast ---------- */
  let tt;
  function toast(m){$('#toastT').textContent=m;$('#toast').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('show'),2200)}

  /* ---------- state ---------- */
  const SIZES=[16,32,48,64,180,192,512];
  const S={img:null,shape:'rounded',fit:'contain',pad:10,bg:'transparent',urls:{},mode:'inline'};

  /* ---------- rendering ---------- */
  function shapePath(ctx,s,shape){
    const r=shape==='circle'?s/2:shape==='rounded'?s*.22:0;
    ctx.beginPath();
    ctx.moveTo(r,0);ctx.lineTo(s-r,0);ctx.arcTo(s,0,s,r,r);
    ctx.lineTo(s,s-r);ctx.arcTo(s,s,s-r,s,r);
    ctx.lineTo(r,s);ctx.arcTo(0,s,0,s-r,r);
    ctx.lineTo(0,r);ctx.arcTo(0,0,r,0,r);
    ctx.closePath();
  }
  function renderMaster(size){
    const c=document.createElement('canvas');c.width=c.height=size;
    const x=c.getContext('2d');
    x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
    x.save();shapePath(x,size,S.shape);x.clip();
    if(S.bg!=='transparent'){x.fillStyle=S.bg;x.fillRect(0,0,size,size)}
    const p=size*S.pad/100, inner=size-2*p;
    const iw=S.img.naturalWidth||S.img.width, ih=S.img.naturalHeight||S.img.height;
    const k=S.fit==='cover'?Math.max(inner/iw,inner/ih):Math.min(inner/iw,inner/ih);
    const w=iw*k,h=ih*k;
    x.save();
    if(S.fit==='cover'){x.beginPath();x.rect(p,p,inner,inner);x.clip()}
    x.drawImage(S.img,(size-w)/2,(size-h)/2,w,h);
    x.restore();x.restore();
    return c;
  }
  function scaled(master,size){
    if(size===master.width)return master;
    let cur=master;
    while(cur.width/2>size){ // step-down for sharper small icons
      const n=document.createElement('canvas');n.width=n.height=Math.max(size,Math.round(cur.width/2));
      const g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cur,0,0,n.width,n.height);cur=n;
    }
    const f=document.createElement('canvas');f.width=f.height=size;
    const g=f.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cur,0,0,size,size);
    return f;
  }

  let raf;
  function update(){cancelAnimationFrame(raf);raf=requestAnimationFrame(doUpdate)}
  function doUpdate(){
    if(!S.img)return;
    const m=renderMaster(512);
    const mp=$('#mainPv').getContext('2d');mp.clearRect(0,0,512,512);mp.drawImage(m,0,0);
    SIZES.forEach(s=>{S.urls[s]=scaled(m,s).toDataURL('image/png')});
    $('#p16').src=S.urls[16];$('#p32').src=S.urls[32];$('#p64').src=S.urls[64];$('#p180').src=S.urls[180];
    $('#tabIco').src=S.urls[32];
    const fav=$('#siteFavicon');fav.type='image/png';fav.href=S.urls[32];
    renderCode();
  }

  /* ---------- code ---------- */
  const kb=u=>(Math.round(u.length*.75/102.4)/10)+' KB';
  function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  function buildCode(full,mode){
    mode=mode||S.mode;
    const U=s=>full?S.urls[s]:S.urls[s].slice(0,44)+'…['+kb(S.urls[s])+']';
    if(mode==='inline'){
      return [
        '<!-- Perfect Icon : favicon -->',
        '<link rel="icon" type="image/png" sizes="32x32" href="'+U(32)+'">',
        '<link rel="icon" type="image/png" sizes="192x192" href="'+U(192)+'">',
        '<link rel="apple-touch-icon" sizes="180x180" href="'+U(180)+'">'
      ].join('\n');
    }
    return [
      '<!-- Perfect Icon : favicon -->',
      '<link rel="icon" type="image/x-icon" href="/favicon.ico">',
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
      '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
      '<link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png">',
      '<link rel="icon" type="image/png" sizes="512x512" href="/android-chrome-512x512.png">',
      '<link rel="manifest" href="/site.webmanifest">'
    ].join('\n');
  }
  function renderCode(){
    const lines=buildCode(false).split('\n').map(l=>{
      if(l.startsWith('<!--'))return '<span class="a">'+esc(l)+'</span>';
      return esc(l).replace(/(href|rel|type|sizes)=&quot;/g,'$1=&quot;').replace(/(\w+)="([^"]*)"/g,'<span class="a">$1=</span><span class="v">"$2"</span>').replace(/^(&lt;link)/,'<span class="c">$1</span>');
    });
    $('#codeBox').innerHTML=lines.join('\n');
    $('#codeNote').innerHTML=S.mode==='inline'
      ?'<b>No files needed.</b> The full Base64 icon is copied to your clipboard (the preview above is shortened). Paste it inside <b>&lt;head&gt;</b>.'
      :'Upload the files from the <b>ZIP</b> to your website\'s <b>root folder</b>, then paste this code inside <b>&lt;head&gt;</b>.';
  }

  /* ---------- load image ---------- */
  function loadFile(f){
    if(!f||!f.type.startsWith('image/'))return toast('Please choose an image file');
    if(f.size>15*1024*1024)return toast('Image is too large (max 15 MB)');
    const url=URL.createObjectURL(f),img=new Image();
    img.onload=()=>{
      S.img=img;
      $('#drop').classList.add('has');$('#swapBtn').style.display='';
      $('#out').classList.add('show');
      update();
      toast('Icon generated');
      setTimeout(()=>$('#out').scrollIntoView({behavior:'smooth',block:'start'}),250);
    };
    img.onerror=()=>toast('Could not read this image');
    img.src=url;
  }
  $('#file').addEventListener('change',e=>{loadFile(e.target.files[0]);e.target.value=''});
  const drop=$('#drop');
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over')}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('over')}));
  drop.addEventListener('drop',e=>loadFile(e.dataTransfer.files[0]));
  drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#file').click()}});
  window.addEventListener('paste',e=>{
    const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));
    if(it)loadFile(it.getAsFile());
  });

  /* ---------- controls ---------- */
  $$('.seg[data-k]').forEach(seg=>seg.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    seg.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    S[seg.dataset.k]=b.dataset.v;update();
  }));
  $('#bgSw').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    $$('#bgSw button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    S.bg=b.dataset.v;update();
  });
  const pad=$('#pad');
  function padUI(){$('#padV').textContent=pad.value+'%';pad.style.setProperty('--p',(pad.value/30*100)+'%')}
  pad.addEventListener('input',()=>{S.pad=+pad.value;padUI();update()});padUI();

  $('#codeMode').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    $$('#codeMode button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    S.mode=b.dataset.v;renderCode();
  });

  $('#copyBtn').addEventListener('click',async()=>{
    if(!S.img)return;
    const text=buildCode(true);
    try{await navigator.clipboard.writeText(text)}
    catch(_){const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()}
    const sp=$('#copyBtn span');sp.textContent='Copied!';toast('Code copied — paste it inside <head>');
    setTimeout(()=>sp.textContent='Copy code',1800);
  });

  /* ---------- downloads ---------- */
  const bytes=url=>{const b=atob(url.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
  function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}

  const T=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0});
  const crc32=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0};

  function makeZip(files){
    const enc=new TextEncoder(),parts=[],cd=[];let off=0;
    for(const f of files){
      const n=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;
      const lh=new DataView(new ArrayBuffer(30));
      lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);
      lh.setUint16(12,0x21,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,n.length,true);
      parts.push(new Uint8Array(lh.buffer),n,f.data);
      const ch=new DataView(new ArrayBuffer(46));
      ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);
      ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,n.length,true);ch.setUint32(42,off,true);
      cd.push(new Uint8Array(ch.buffer),n);
      off+=30+n.length+sz;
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
  const icoBlob=()=>makeIco([16,32,48].map(s=>({s,d:bytes(S.urls[s])})));

  const NAMES={16:'favicon-16x16.png',32:'favicon-32x32.png',48:'favicon-48x48.png',64:'favicon-64x64.png',180:'apple-touch-icon.png',192:'android-chrome-192x192.png',512:'android-chrome-512x512.png'};
  $('#pngs').innerHTML=SIZES.map(s=>'<button data-s="'+s+'">PNG '+s+'</button>').join('');
  $('#pngs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!S.img)return;const s=+b.dataset.s;save(new Blob([bytes(S.urls[s])],{type:'image/png'}),NAMES[s]);toast('Downloaded '+NAMES[s])});
  $('#dlIco').addEventListener('click',()=>{if(!S.img)return;save(icoBlob(),'favicon.ico');toast('Downloaded favicon.ico')});
  $('#dlZip').addEventListener('click',()=>{
    if(!S.img)return;
    const enc=new TextEncoder();
    const files=SIZES.map(s=>({name:NAMES[s],data:bytes(S.urls[s])}));
    icoBlob().arrayBuffer().then(buf=>{
      files.push({name:'favicon.ico',data:new Uint8Array(buf)});
      files.push({name:'site.webmanifest',data:enc.encode(JSON.stringify({name:'',short_name:'',icons:[{src:'/android-chrome-192x192.png',sizes:'192x192',type:'image/png'},{src:'/android-chrome-512x512.png',sizes:'512x512',type:'image/png'}],theme_color:'#FF7A00',background_color:'#FFFFFF',display:'standalone'},null,2))});
      files.push({name:'install-code.html',data:enc.encode(buildCode(true,'files')+'\n')});
      save(makeZip(files),'perfect-icon-favicons.zip');toast('Favicon pack downloaded');
    });
  });

  /* ---------- sliding toggle with wobble ---------- */
  $$('.seg').forEach(seg=>{
    const ind=document.createElement('span');ind.className='ind';ind.innerHTML='<i></i>';
    seg.prepend(ind);
    const pos=anim=>{
      const on=seg.querySelector('button.on');if(!on||!on.offsetWidth)return;
      if(!anim)ind.style.transition='none';
      ind.style.width=on.offsetWidth+'px';
      ind.style.transform='translateX('+on.offsetLeft+'px)';
      if(!anim){void ind.offsetWidth;ind.style.transition=''}
    };
    pos(false);
    new ResizeObserver(()=>pos(false)).observe(seg);
    seg.addEventListener('click',e=>{
      if(!e.target.closest('button'))return;
      pos(true);
      const i=ind.firstChild;i.classList.remove('wob');void i.offsetWidth;i.classList.add('wob');
    });
  });
  /* ---------- test live favicon ---------- */
  (function(){
    const m=$('#tlModal'),inp=$('#tlInput'),res=$('#tlRes'),st=$('#tlStatus'),found=$('#tlFound'),go=$('#tlGo');
    let last=null,tok=0;
    const open=()=>{last=document.activeElement;m.classList.add('open');m.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>inp.focus(),300)};
    const close=()=>{m.classList.remove('open');m.setAttribute('aria-hidden','true');document.body.style.overflow='';if(last&&last.focus)last.focus()};
    $('#testBtn').addEventListener('click',open);
    $('#tlClose').addEventListener('click',close);
    m.addEventListener('click',e=>{if(e.target===m)close()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open'))close()});
 
    const parse=v=>{
      v=v.trim();if(!v)return null;
      if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(v))v='https://'+v;
      try{
        const u=new URL(v);
        if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.'))return null;
        return u;
      }catch(_){return null}
    };
    const probe=url=>new Promise(r=>{
      const i=new Image();let done=false;
      const f=ok=>{if(!done){done=true;r(ok)}};
      i.onload=()=>f(i.naturalWidth>0);i.onerror=()=>f(false);
      setTimeout(()=>f(false),8000);i.src=url;
    });
    const msg=(t,type)=>{res.classList.add('show');found.style.display='none';st.className='tl-status '+type;st.textContent=t};
 
    async function check(){
      const u=parse(inp.value);
      if(!u)return msg('Please enter a valid website address, for example example.com','err');
      const my=++tok;
      go.disabled=true;msg('Checking '+u.hostname+' …','load');
      const list=[
        {u:'https://'+u.hostname+'/favicon.ico',s:"your site's /favicon.ico"},
        {u:'https://t0.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&url='+encodeURIComponent('https://'+u.hostname)+'&size=64',s:'Google favicon cache'},
        {u:'https://icons.duckduckgo.com/ip3/'+u.hostname+'.ico',s:'DuckDuckGo favicon cache'}
      ];
      for(const c of list){
        if(my!==tok)return;
        if(await probe(c.u)){
          if(my!==tok)return;
          ['tlTab','tlI16','tlI32','tlI64'].forEach(id=>{$('#'+id).src=c.u});
          $('#tlHost').textContent=u.hostname;
          found.style.display='block';res.classList.add('show');
          st.className='tl-status ok';st.textContent='Favicon found · source: '+c.s;
          go.disabled=false;return;
        }
      }
      if(my===tok){msg('No favicon found for '+u.hostname+'. Make sure the files are in the root folder and the link tags are inside <head>.','err');go.disabled=false}
    }
    go.addEventListener('click',check);
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});
  })();

  /* ---------- hero icon shape cycle ---------- */
  (function(){
    const shapes=[
      'M12 2l2.9 6.3 6.9.9-5 4.8 1.2 6.9L12 17.6 6 20.9l1.2-6.9-5-4.8 6.9-.9z',
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
      'M13 2L4 14h7l-1 8 9-12h-7z',
      'M12 2l8.66 5v10L12 22l-8.66-5V7z',
      'M12 2l10 10-10 10L2 12z',
      'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z'
    ];
    const bigSvg=$('#heroBig'),tab=$('#heroTab');
    if(!bigSvg||!tab)return;
    const big=bigSvg.querySelector('path');
    big.setAttribute('fill-rule','evenodd');
    const tabPath=document.createElementNS('http://www.w3.org/2000/svg','path');
    tabPath.setAttribute('fill','#fff');
    tabPath.setAttribute('fill-rule','evenodd');
    tabPath.setAttribute('transform','translate(12 12) scale(.6) translate(-12 -12)');
    tab.querySelectorAll('path').forEach(p=>p.remove());
    tab.appendChild(tabPath);
    let i=0;
    const set=()=>{
      big.setAttribute('d',shapes[i]);
      tabPath.setAttribute('d',shapes[i]);
      [bigSvg,tab].forEach(s=>{s.classList.remove('shp');void s.getBoundingClientRect();s.classList.add('shp')});
      i=(i+1)%shapes.length;
    };
    set();
    setInterval(set,1000);
  })();

  /* ---------- guide tabs ---------- */
  $('#gTabs').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    $$('#gTabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    $$('.panel').forEach(p=>p.classList.toggle('on',p.id===b.dataset.t));
  });
})();
;
/* tglyph-rot : the three tool cards change their sample icon every second */
(function(){
  const O='linear-gradient(135deg,#FF7A00,#D94F00)',D='linear-gradient(135deg,#D94F00,#8F3200)',K='#111111',W='#FFFFFF';
  const R=['18px','50%','8px','28px'];
  const svg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
  const IMG=[
    '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 9"/>',
    '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    '<path d="M12 20s-7-4.6-9-9.2C1.8 7.5 4 4.5 7 4.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 3 0 5.2 3 4 6.3C19 15.4 12 20 12 20z"/>',
    '<path d="M3 20l6-10 4 6 3-4 5 8z"/>',
    '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'
  ];
  const IMGBG=[O,K,D,O,K,D];
  const TXT=['Aa','Pi','Xy','K9','Zz','Hi'];
  const TXTBG=[K,O,D,W,K,O];
  const EMO=['\u{1F60E}','\u{1F680}','\u{1F525}','\u{1F308}','\u2B50','\u{1F3A8}','\u{1F355}','\u{1F43C}','\u{1F4A1}','\u{1F30D}'];
  const EMOBG=[W,'#FFF1D6','#E3F2FF',W,'#FFE3EC','#EAFBEA'];
  const sets=[
    {sel:'a.tcard[href="#studio"] .tglyph',items:IMG.map((p,i)=>({h:svg(p),bg:IMGBG[i],c:'#fff',b:'0',r:R[i%R.length]}))},
    {sel:'a.tcard[href="/text-to-ico"] .tglyph',items:TXT.map((t,i)=>({h:t,bg:TXTBG[i],c:TXTBG[i]===W?K:'#fff',b:TXTBG[i]===W?'1.5px solid #111':'0',r:R[(i+1)%R.length]}))},
    {sel:'a.tcard[href="/emoji-to-ico"] .tglyph',items:EMO.map((e,i)=>({h:e,bg:EMOBG[i%EMOBG.length],c:K,b:'1.5px solid #111',r:R[(i+2)%R.length]}))}
  ];
  sets.forEach((set,n)=>{
    const el=document.querySelector(set.sel);if(!el)return;
    let i=0;
    function apply(it){
      el.innerHTML=it.h;el.style.background=it.bg;el.style.color=it.c;el.style.border=it.b;el.style.borderRadius=it.r;
      el.style.boxShadow=it.b==='0'?'0 10px 22px rgba(17,17,17,.22)':'none';
    }
    apply(set.items[0]);
    function tick(){
      el.classList.add('out');
      setTimeout(()=>{i=(i+1)%set.items.length;apply(set.items[i]);el.classList.remove('out')},230);
    }
    setTimeout(()=>setInterval(tick,1000),n*330);
  });
})();
