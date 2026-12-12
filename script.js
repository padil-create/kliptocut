const $=s=>document.querySelector(s);
const cv=$('#cv'),cx=cv.getContext('2d'),v=$('#v'),tl=$('#tl'),lane=$('#lane');
let saveT,loading=false,pid=null,pname='',saved=false;
let PPS=48;
const KP={v:['px','py','zoom','ang','op'],t:['x','y','z','a','op']},KD={px:0,py:0,zoom:100,ang:0,op:100,x:.5,y:.75,z:.07,a:0};
function KF(o,k,tt){const f=o.kf;if(!f||!f.length)return o;const q={...o};let i=0;while(i<f.length-1&&f[i+1].t<=tt)i++;const A=f[i],B=f[Math.min(i+1,f.length-1)],u=tt<=A.t||B.t===A.t?0:tt>=B.t?1:(tt-A.t)/(B.t-A.t);
  KP[k].forEach(p=>{const a=A[p]??KD[p],b=B[p]??a;q[p]=a+(b-a)*u});return q}
const SZ={'9:16':[540,960],'4:5':[576,720],'1:1':[720,720],'16:9':[960,540]};
const FIL=[['Normal','none'],['Hitam putih','grayscale(1)'],['Sepia','sepia(.8)'],['Cerah','saturate(1.6) contrast(1.1)'],['Dingin','saturate(1.2) hue-rotate(-25deg)'],['Pudar','contrast(.85) brightness(1.1) saturate(.8)'],['Vintage','sepia(.5) contrast(1.1) brightness(.95) saturate(1.3)'],['Noir','grayscale(1) contrast(1.4) brightness(.9)'],['Hangat','sepia(.25) saturate(1.3) hue-rotate(-10deg)'],['Drama','contrast(1.35) saturate(1.2) brightness(.92)'],['Neon','saturate(2.2) contrast(1.15) hue-rotate(15deg)'],['Matte','contrast(.9) brightness(1.05) saturate(.85) sepia(.1)']];
const TOOLS=[['edit','Edit','M6 6l12 12M6 18L18 6M5 3.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM5 15.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z'],['cap','Keterangan','M4 6h16v12H4zM7 10h3M13 10h4M7 14h5'],['kf','Keyframe','M12 4l6 8-6 8-6-8z'],['back','Kembali','M15 6l-6 6 6 6'],['grid','Grid','M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16'],['loop','Ulang','M4 12a8 8 0 0114-5.3M20 4v5h-5M20 12a8 8 0 01-14 5.3M4 20v-5h5'],['tedit','Edit','M4 20h4L19 9l-4-4L4 16zM14 6l4 4'],['tdup','Salin','M8 8h11v11H8zM5 16V5h11'],['tdel','Hapus','M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'],['add','Tambah','M12 5v14M5 12h14'],['split','Pisah','M12 3v18M8 8H4M8 16H4M16 8h4M16 16h4'],['trim','Trim','M6 3v18M18 3v18M6 12h12'],['speed','Kecepatan','M4 17a8 8 0 1116 0M12 17l4-5'],['vol','Suara','M4 9v6h4l5 4V5L8 9H4zM17 9a4 4 0 010 6'],['adj','Atur','M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6'],['filter','Filter','M12 3a9 9 0 100 18 9 9 0 000-18zM12 3v18M12 8h4M12 13h5'],['text','Teks','M5 6V4h14v2M12 4v16M9 20h6'],['sticker','Stiker','M12 3a9 9 0 100 18 9 9 0 000-18zM8.5 14a4 4 0 007 0M9 9.5h.01M15 9.5h.01'],['proj','Latar','M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4'],['fmt','Format','M4 7h16v10H4zM9 7v10M15 7v10'],['join','Gabung','M4 12h6M14 12h6M10 8l4 4-4 4'],['dup','Duplikat','M8 8h11v11H8zM5 16V5h11'],['del','Hapus','M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13']];

let clips=[],texts=[],sel=-1,tool='',t=0,playing=false,cur=-1,ld=false,pend=0,exporting=null,ty=75,AC=null,dest=null,AR='9:16',BG='#000',Q=4,tz=7,tbg=false,HS=[],RS=[],tf='system-ui,sans-serif',tup=false,tan='',tdur=2.5,txx=50,WM='',FPS=30,LOOP=false,MUTE=false,G=null,dest2=null,CAPN=0,RES=540,FMT='auto',AUTO=true,SO=null,cropOn=false,VB=null;
const len=c=>(c.out-c.in)/c.speed;
const total=()=>clips.reduce((a,c)=>a+len(c),0);
const starts=()=>{let s=0;return clips.map(c=>{const r=s;s+=len(c);return r})};
const fmt=x=>{x=Math.max(0,x);return Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0')};
const f1=x=>(+x).toFixed(2)+' dtk';
function toast(m){const e=$('#toast');e.textContent=m;e.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>e.hidden=true,3200)}

/* playback */
function locate(time){const st=starts();for(let i=clips.length-1;i>=0;i--)if(time>=st[i])return[i,time-st[i]];return[0,0]}
function goto(i,l){const c=clips[i],ts=c.in+l*c.speed;cur=i;if(!c.url)return;pend=ts;v.defaultPlaybackRate=v.playbackRate=c.speed;v.volume=c.vol;
  if(v.getAttribute('src')!==c.url){ld=true;v.src=c.url;v.onloadedmetadata=()=>{v.currentTime=pend;v.playbackRate=clips[cur]?clips[cur].speed:1;ld=false;if(playing)v.play().catch(()=>{})}}
  else if(!ld){v.currentTime=ts;if(playing&&v.paused)v.play().catch(()=>{})}}
function seek(time){if(!clips.length)return;t=Math.min(Math.max(0,time),total());const[i,l]=locate(t);goto(i,Math.min(l,len(clips[i])))}
function seekTo(time){seek(time);tl.scrollLeft=t*PPS}
function initAudio(){if(AC!==null)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const s=AC.createMediaElementSource(v);dest=AC.createMediaStreamDestination();G=AC.createGain();G.gain.value=MUTE?0:1;s.connect(G);G.connect(AC.destination);G.connect(dest);dest2=AC.createMediaStreamDestination();s.connect(dest2)}catch(e){AC=false}if(AC&&AC.state==='suspended')AC.resume()}
function play(){if(!clips.length)return;if(clips.some(c=>c.missing))return toast('Pilih ulang video yang hilang lewat tombol Tambah.');initAudio();if(t>=total()-.05)seek(0);playing=true;const[i,l]=locate(t);goto(i,l);v.play().catch(()=>{});ui()}
function pause(){playing=false;v.pause();ui()}
function ui(){$('#pl').innerHTML=playing?'<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="3" y="2" width="4" height="14" rx="1"/><rect x="11" y="2" width="4" height="14" rx="1"/></svg>':'<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M4 2l12 7-12 7z"/></svg>'}
$('#pl').onclick=()=>playing?pause():play();

/* render frame */
function draw(c){c=KF(c,'v',(v.currentTime-c.in)/c.speed);const W=cv.width,Hh=cv.height;VB=null;cx.globalAlpha=1;cx.filter='none';cx.fillStyle=BG==='blur'?'#000':BG;cx.fillRect(0,0,W,Hh);
  if(!c.url){cx.fillStyle='#fff';cx.font='600 '+W*.045+'px system-ui,sans-serif';cx.textAlign='center';cx.fillText('Video belum dipilih',W/2,Hh/2)}
  if(c.url&&v.videoWidth){const vw=v.videoWidth,vh=v.videoHeight,o=(c.rot||0)%2,fit=(c.fill?Math.max:Math.min)(W/(o?vh:vw),Hh/(o?vw:vh)),z=(c.zoom||100)/100,w=vw*fit*z,h=vh*fit*z,lt=(v.currentTime-c.in)/c.speed,fd=c.fade||0;
    if(BG==='blur'){const r=Math.max(W/vw,Hh/vh);cx.filter='blur(24px) brightness(.6)';cx.drawImage(v,(W-vw*r)/2,(Hh-vh*r)/2,vw*r,vh*r)}
    cx.globalAlpha=(c.op??100)/100*(fd?Math.max(0,Math.min(1,lt/fd,(len(c)-lt)/fd)):1);
    cx.filter=((c.filter==='none'?'':c.filter)+' brightness('+(c.b??100)+'%) contrast('+(c.k??100)+'%) saturate('+(c.s??100)+'%)'+(c.hue?' hue-rotate('+c.hue+'deg)':'')+(c.blr?' blur('+c.blr+'px)':'')+(c.sep?' sepia('+c.sep+'%)':'')+(c.gry?' grayscale('+c.gry+'%)':'')).trim();
    VB={x:W/2+(c.px||0)*W,y:Hh/2+(c.py||0)*Hh,w:w,h:h,a:((c.rot||0)*90+(c.ang||0))*Math.PI/180};cx.save();cx.translate(VB.x,VB.y);cx.rotate(VB.a);cx.scale(c.flip?-1:1,c.flipv?-1:1);cx.drawImage(v,-w/2,-h/2,w,h);cx.restore();cx.globalAlpha=1;cx.filter='none';
    if(c.vig){const g=cx.createRadialGradient(W/2,Hh/2,Math.min(W,Hh)*.2,W/2,Hh/2,Math.max(W,Hh)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+c.vig/100+')');cx.fillStyle=g;cx.fillRect(0,0,W,Hh)}}
  TB.length=0;texts.forEach((x,i)=>{if(t>=x.s&&t<=x.s+x.d){x=KF(x,'t',t-x.s);const fs=W*(x.z||.07),k=Math.min(1,(t-x.s)/.4),yy=Hh*x.y+(x.an==='up'?(1-k)*fs:0),xx=W*(x.x??.5),tx=x.u?x.txt.toUpperCase():x.txt,an=(x.a||0)*Math.PI/180;
    cx.save();cx.translate(xx,yy);cx.rotate(an);cx.globalAlpha=(x.op??100)/100*(x.an?Math.min(k,(x.s+x.d-t)/.4,1):1);cx.font='700 '+fs+'px '+(x.f||'system-ui,sans-serif');cx.textAlign='center';cx.textBaseline='middle';
    const mw=Math.min(cx.measureText(tx).width,W*.92);
    if(x.bg){const w=mw+fs*.8;cx.fillStyle='rgba(0,0,0,.6)';cx.beginPath();(cx.roundRect||cx.rect).call(cx,-w/2,-fs*.8,w,fs*1.6,fs*.3);cx.fill()}
    else{cx.lineJoin='round';cx.lineWidth=fs*.16;cx.strokeStyle='rgba(0,0,0,.75)';cx.strokeText(tx,0,0,W*.92)}
    cx.fillStyle=x.col;cx.fillText(tx,0,0,W*.92);cx.restore();TB[i]={x:xx,y:yy,w:mw+fs*.5,h:fs*1.4,a:an}}});
  if(WM){cx.font='600 '+W*.035+'px system-ui,sans-serif';cx.textAlign='right';cx.fillStyle='rgba(255,255,255,.7)';cx.fillText(WM,W*.97,Hh-W*.04)}
  if(!exporting&&!cropOn){const b=SO&&(SO.k==='t'?TB[SO.i]:VB);
    if(b){cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.strokeStyle='#fff';cx.lineWidth=Math.max(2,W*.006);cx.strokeRect(-b.w/2,-b.h/2,b.w,b.h);cx.fillStyle='#fff';[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{cx.beginPath();cx.arc(sx*b.w/2,sy*b.h/2,W*.013,0,7);cx.fill()});cx.restore()}
    if(P.size&&b){cx.save();cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=Math.max(1.5,W*.003);cx.setLineDash([W*.02,W*.015]);
      if(GD.gx){cx.beginPath();cx.moveTo(W/2,0);cx.lineTo(W/2,Hh);cx.stroke()}if(GD.gy){cx.beginPath();cx.moveTo(0,Hh/2);cx.lineTo(W,Hh/2);cx.stroke()}cx.restore()}
    if(P.size===2&&SO){const o=obj();if(o){cx.font='700 '+W*.04+'px system-ui,sans-serif';cx.textAlign='center';cx.fillStyle=GD.ga?'#f5b83d':'#fff';cx.fillText(Math.round(ga(o))+'°',W/2,Hh*.07)}}}}
function loop(){
  if(clips.length&&cur>=0){const c=clips[cur];
    if(playing&&!ld){t=starts()[cur]+(v.currentTime-c.in)/c.speed;if(c.afade){const q2=(v.currentTime-c.in)/c.speed;v.volume=Math.max(0,Math.min(1,q2/.7,(len(c)-q2)/.7))*c.vol}
      if(v.currentTime>=c.out-.04||v.ended){if(cur<clips.length-1)nxt();else{if(LOOP&&!exporting){seek(0);requestAnimationFrame(loop);return}t=total();pause();if(exporting)setTimeout(()=>exporting&&exporting.rec.state!=='inactive'&&exporting.rec.stop(),350)}}}
    if(!ld)draw(c)}
  $('#tm').textContent=fmt(t)+' / '+fmt(total());
  if(playing)tl.scrollLeft=t*PPS;
  if(exporting)$('#xp').style.width=Math.min(100,t/Math.max(.1,total())*100)+'%';
  requestAnimationFrame(loop)}
tl.onscroll=()=>{if(playing||exporting||TLD||!clips.length)return;seek(tl.scrollLeft/PPS)};
tl.addEventListener('touchstart',()=>{if(playing&&!exporting)pause()},{passive:true});

/* timeline */
function sizeSp(){document.querySelectorAll('.sp').forEach(s=>s.style.width=tl.clientWidth/2+'px')}
window.onresize=sizeSp;
let CE=[],TE=[],TR={},TLD=null,CSEL=false,RLE=null,RK='',ADDB=null,capOn=false,CAPR=null,CAPL='',CAPM='Xenova/whisper-base',CAPS='',KFL=false;
function kfm(d,o,base){if(!d||!o.kf)return;o.kf.forEach(a=>{const m=document.createElement('b');m.className='kfm';m._t=a.t;m.style.left=a.t*PPS-7+'px';m.onclick=e=>{e.stopPropagation();pause();seekTo(base+a.t)};d.append(m)})}
function fillRuler(){if(!RLE)return;const T=total(),key=PPS+'|'+Math.ceil(T);if(key===RK)return;RK=key;RLE.textContent='';const st=[1,2,5,10,15,30,60,120,300].find(s=>s*PPS>=64)||600,f2=n=>String(n).padStart(2,'0');
  for(let x=0;x<=T+st;x+=st){const e=document.createElement('i');e.style.left=x*PPS+'px';e.textContent=f2(Math.floor(x/60))+':'+f2(Math.floor(x%60));RLE.append(e)}}
const ktOf=(o,k)=>k==='t'?t-o.s:t-(starts()[clips.indexOf(o)]||0),kk=()=>SO&&SO.k==='t'?'t':'v';
function kfSync(o,k){if(!o||!o.kf||!o.kf.length)return;const tt=ktOf(o,k),e=o.kf.find(a=>Math.abs(a.t-tt)<.06),s=Object.fromEntries(KP[k].map(p=>[p,o[p]??KD[p]]));if(e)Object.assign(e,s);else{o.kf.push({t:tt,...s});o.kf.sort((a,b)=>a.t-b.t)}}
function kfObj(){if(SO&&SO.k==='t')return[TS(),'t'];return[clips[sel>=0?sel:0],'v']}
function kfOn(){const[o,k]=kfObj();if(!o||!o.kf)return false;const tt=ktOf(o,k);return o.kf.some(a=>Math.abs(a.t-tt)<.06)}
function kfToggle(){if(!SO&&!CSEL)return toast('Pilih klip, teks, atau stiker dulu.');const[o,k]=kfObj();if(!o)return toast('Pilih klip atau teks dulu.');const tt=ktOf(o,k),L=k==='t'?o.d:len(o);if(tt<0||tt>L)return toast('Geser garis kuning ke dalam blok dulu.');
  mark();o.kf=o.kf||[];const i=o.kf.findIndex(a=>Math.abs(a.t-tt)<.06);
  if(i>=0){o.kf.splice(i,1);if(!o.kf.length)delete o.kf}else{const q=KF(o,k,tt);o.kf.push({t:tt,...Object.fromEntries(KP[k].map(p=>[p,q[p]??KD[p]]))});o.kf.sort((a,b)=>a.t-b.t)}
  renderTL();hl();toast(i>=0?'Keyframe dihapus.':'Keyframe ditambah. Pindah waktu lalu geser objek.')}
function addCap(txt,s,e){txt=(txt||'').trim();if(!txt)return;const w=txt.split(/\s+/),n=Math.max(1,Math.ceil(w.length/7)),per=Math.ceil(w.length/n),d=Math.max(.8,e-s)/n;
  for(let i=0;i<n;i++){const part=w.slice(i*per,(i+1)*per).join(' ');if(part)texts.push({txt:part,s:Math.max(0,s+i*d),d:Math.max(.6,d),y:.86,x:.5,z:.055,bg:true,col:'#ffffff',cap:true})}renderTL()}
let WH=null;
async function loadWhisper(model,prog){if(WH&&WH.key===model)return WH.asr;const M=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js');M.env.allowLocalModels=false;const asr=await M.pipeline('automatic-speech-recognition',model,{progress_callback:prog});WH={key:model,asr};return asr}
async function clipAudio(c){const buf=await(await fetch(c.url)).arrayBuffer(),AX=new(window.AudioContext||window.webkitAudioContext)();let ab;try{ab=await AX.decodeAudioData(buf)}finally{if(AX.close)AX.close()}
  const i0=Math.floor(c.in*ab.sampleRate),i1=Math.min(ab.length,Math.ceil(c.out*ab.sampleRate)),n=i1-i0;if(n<=0)return null;
  const off=new OfflineAudioContext(1,Math.max(1,Math.ceil(n/ab.sampleRate*16000)),16000),b2=off.createBuffer(ab.numberOfChannels,n,ab.sampleRate);for(let k=0;k<ab.numberOfChannels;k++)b2.copyToChannel(ab.getChannelData(k).subarray(i0,i1),k);
  const src=off.createBufferSource();src.buffer=b2;src.connect(off.destination);src.start();return(await off.startRendering()).getChannelData(0)}
function capSay(m){CAPS=m;const e=$('#capst');if(e)e.textContent=m}
function capStop(){capOn=false;capSay('Dihentikan.');if(tool==='cap')panel()}
async function autoCap(){if(capOn)return;if(!clips.length||clips.some(c=>c.missing))return toast('Pilih ulang video yang hilang dulu.');
  capOn=true;CAPN=0;const st=starts();if(tool==='cap')panel();
  try{capSay('Memuat model pengenal suara...');const asr=await loadWhisper(CAPM,p=>{if(p&&p.status==='progress'&&p.total)capSay('Mengunduh model '+Math.round(p.loaded/p.total*100)+'%')});
    for(let i=0;i<clips.length&&capOn;i++){const c=clips[i];capSay('Membaca suara klip '+(i+1)+' dari '+clips.length+'...');let a=null;try{a=await clipAudio(c)}catch(e){capSay('Klip '+(i+1)+' tidak punya suara yang bisa dibaca.');continue}
      if(!a||a.length<8000)continue;capSay('Menganalisis suara klip '+(i+1)+' dari '+clips.length+'...');
      const o=await asr(a,{...(CAPL?{language:CAPL}:{}),task:'transcribe',chunk_length_s:30,stride_length_s:5,return_timestamps:true});
      (o.chunks||[]).forEach(ch=>{const x=(ch.text||'').trim();if(!x||/^[\[\(].*[\]\)]$/.test(x))return;const s0=ch.timestamp[0]||0,e0=ch.timestamp[1]??s0+2;addCap(x,st[i]+s0/c.speed,st[i]+e0/c.speed);CAPN++})}
    capSay(CAPN?CAPN+' keterangan dibuat dari suara video.':'Tidak ada ucapan yang terdeteksi.');toast(CAPN?CAPN+' keterangan dibuat. Periksa dan edit bila perlu.':'Tidak ada ucapan yang terdeteksi.')
  }catch(e){capSay('Gagal: '+((e&&e.message)||'galat').slice(0,90));toast('Keterangan gagal. Cek internet lalu coba lagi.')}
  capOn=false;if(tool==='cap')panel()}
const THC={};
async function mkThumbs(url,dur){if(THC[url]||!url||!(dur>0))return;const iv=Math.max(.5,dur/200),n=Math.ceil(dur/iv),th=THC[url]={iv,f:[],ar:1.78},vv=document.createElement('video');vv.muted=true;vv.playsInline=true;vv.preload='auto';vv.src=url;
  await new Promise(r=>{vv.onloadeddata=r;vv.onerror=r});if(!vv.videoWidth){delete THC[url];return}
  th.ar=vv.videoWidth/vv.videoHeight;const cc=document.createElement('canvas');cc.height=64;cc.width=Math.max(24,Math.round(64*th.ar));const g=cc.getContext('2d');
  for(let i=0;i<n;i++){await new Promise(r=>{vv.onseeked=r;vv.onerror=r;vv.currentTime=Math.min(dur-.05,i*iv+.01)});g.drawImage(vv,0,0,cc.width,cc.height);th.f[i]=cc.toDataURL('image/jpeg',.55);if(i%3===2||i===n-1)paintStrips()}
  vv.removeAttribute('src');vv.load()}
function strip(d,c){let s=d.querySelector('.fstrip');if(!s){s=document.createElement('div');s.className='fstrip';d.prepend(s)}s.innerHTML='';const th=THC[c.url];if(!th||!th.f.length)return;
  const tw=Math.max(24,Math.round(50*th.ar)),pos0=c.in*PPS/c.speed,j0=Math.floor(pos0/tw),off=pos0-j0*tw,w=Math.max(len(c)*PPS-2,46),k=Math.ceil((w+off)/tw)+1;
  for(let n=0;n<k;n++){const st=((j0+n+.5)*tw/PPS)*c.speed;let q=Math.max(0,Math.min(th.f.length-1,Math.round(st/th.iv)));while(q>0&&!th.f[q])q--;if(!th.f[q]){q=0;while(q<th.f.length&&!th.f[q])q++}
    const im=document.createElement('i');im.style.width=tw+'px';if(n===0)im.style.marginLeft=-off+'px';if(th.f[q])im.style.backgroundImage='url('+th.f[q]+')';s.append(im)}}
function paintStrips(){clips.forEach((c,i)=>{if(CE[i]&&c.url)strip(CE[i],c)})}
const TS=()=>SO&&SO.k==='t'&&texts[SO.i];
function rowsFor(){const idx=texts.map((x,i)=>i).sort((a,b)=>texts[a].s-texts[b].s),ends=[],R={};idx.forEach(i=>{let r=0;while(ends[r]>texts[i].s+.001)r++;ends[r]=texts[i].s+texts[i].d;R[i]=r});return R}
function layoutTL(){const st=starts();lane.style.width=total()*PPS+'px';
  clips.forEach((c,i)=>{const d=CE[i];if(!d)return;d.style.left=st[i]*PPS+'px';d.style.width=Math.max(len(c)*PPS-2,46)+'px';d.querySelector('small').textContent=len(c).toFixed(1)+' dtk'+(c.speed!==1?' '+c.speed+'x':'')});
  texts.forEach((x,i)=>{const d=TE[i];if(!d)return;d.style.left=x.s*PPS+'px';d.style.width=Math.max(x.d*PPS-2,46)+'px';d.style.top=90+TR[i]*28+'px'});fillRuler();if(ADDB)ADDB.hidden=!clips.length}
function addHandles(d,kind,i){['l','r'].forEach(s=>{const h=document.createElement('i');h.className='hd '+s;h.addEventListener('pointerdown',e=>dragStart(e,kind,i,s));d.append(h)});
  if(kind==='t')d.addEventListener('pointerdown',e=>{if(!e.target.classList.contains('hd'))dragStart(e,kind,i,'m')})}
function dragStart(e,kind,i,side){e.stopPropagation();const el=e.currentTarget;try{el.setPointerCapture(e.pointerId)}catch(_){}
  mark();pause();const o=kind==='t'?texts[i]:clips[i];TLD={kind,i,side,x0:e.clientX,cx:e.clientX,as:0,o0:{...o},id:e.pointerId,w:0,raf:0};
  if(kind==='c')goto(i,0);
  const upd=()=>dragMove((TLD.cx-TLD.x0+TLD.as)/PPS);
  const auto=()=>{if(!TLD)return;const r=tl.getBoundingClientRect(),mvx=TLD.cx-TLD.x0,b0=tl.scrollLeft;if(TLD.cx>r.right-44&&mvx>8)tl.scrollLeft+=12;else if(TLD.cx<r.left+44&&mvx<-8)tl.scrollLeft-=12;TLD.as+=tl.scrollLeft-b0;upd();TLD.raf=requestAnimationFrame(auto)};TLD.raf=requestAnimationFrame(auto);
  const mv2=ev=>{if(TLD&&ev.pointerId===TLD.id){TLD.cx=ev.clientX;upd()}},up2=ev=>{if(!TLD||ev.pointerId!==TLD.id)return;cancelAnimationFrame(TLD.raf);el.removeEventListener('pointermove',mv2);el.removeEventListener('pointerup',up2);el.removeEventListener('pointercancel',up2);dragEnd()};
  el.addEventListener('pointermove',mv2);el.addEventListener('pointerup',up2);el.addEventListener('pointercancel',up2)}
function dragMove(ds){const D=TLD,o=D.kind==='t'?texts[D.i]:clips[D.i],o0=D.o0,lim=m=>{if(!D.w){D.w=1;toast(m)}};
  if(D.kind==='t'){const T=Math.max(total(),o0.s+o0.d);
    if(D.side==='m')o.s=Math.max(0,Math.min(T-o0.d,o0.s+ds));
    else if(D.side==='l'){if(o0.s+ds<0)lim('Sudah di awal video.');const s2=Math.max(0,Math.min(o0.s+o0.d-.2,o0.s+ds));o.s=s2;o.d=o0.s+o0.d-s2}
    else{if(o0.s+o0.d+ds>T)lim('Sudah di akhir video.');o.d=Math.max(.2,Math.min(T-o0.s,o0.d+ds))}}
  else{const k=o0.speed;
    if(D.side==='l'){if(o0.in+ds*k<0)lim('Sudah di awal video asli.');o.in=Math.max(0,Math.min(o0.out-.2,o0.in+ds*k))}
    else{if(o0.out+ds*k>o0.dur)lim('Sudah di akhir video asli. Tarik gagang kiri ke kiri untuk memperpanjang.');o.out=Math.min(o0.dur,Math.max(o0.in+.2,o0.out+ds*k))}}
  if(D.kind==='c'&&o.url&&v.getAttribute('src')===o.url&&!ld)v.currentTime=D.side==='l'?o.in:Math.max(o.in,o.out-.05);
  TR=rowsFor();layoutTL();if(D.kind==='c'&&CE[D.i])strip(CE[D.i],o)}
function dragEnd(){const D=TLD;TLD=null;if(!D)return;if(D.kind==='c'){cur=-1;seekTo(Math.min(t,total()))}renderTL()}
function renderTL(){if(SO&&SO.k==='t'&&!texts[SO.i])SO=null;lane.innerHTML='';CE=[];TE=[];TR=rowsFor();const tsel=!!TS();
  clips.forEach((c,i)=>{const d=document.createElement('div');d.className='clip'+(i===sel&&!tsel&&CSEL?' sel':'');if(c.url){mkThumbs(c.url,c.dur);strip(d,c)}const nm=document.createElement('span');nm.className='nm';nm.textContent=c.name;d.append(nm,document.createElement('small'));
    d.onclick=()=>{sel=i;CSEL=true;SO=null;renderTL();panel()};if(i===sel&&!tsel&&CSEL)addHandles(d,'c',i);CE[i]=d;lane.append(d)});
  texts.forEach((x,i)=>{const on=tsel&&SO.i===i,d=document.createElement('div');d.className='txt'+(on?' sel':'');const lb=document.createElement('span');lb.className='lbl';lb.textContent=x.txt;d.append(lb);
    d.onclick=()=>{if(on)return;SO={k:'t',i};CSEL=false;const y=texts[i];if(t<y.s||t>y.s+y.d)seekTo(y.s+.01);renderTL();panel()};if(on)addHandles(d,'t',i);TE[i]=d;lane.append(d)});
  clips.forEach((c,i)=>kfm(CE[i],c,starts()[i]));texts.forEach((x,i)=>kfm(TE[i],x,x.s));
  const rl=document.createElement('div');rl.className='ruler';lane.append(rl);RLE=rl;RK='';
  
  const rows=Math.max(0,...Object.values(TR))+(texts.length?1:0);tl.style.height=Math.min(176,Math.max(124,100+rows*28))+'px';
  layoutTL();$('#empty').hidden=clips.length>0;sizeSp();renderTools();queueSave()}

/* panel */
function rng(lab,min,max,step,val,fn,show){const w=document.createElement('label');w.className='rg';const s=document.createElement('span'),l=document.createElement('b'),vv=document.createElement('em'),i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;l.textContent=lab;vv.textContent=show(val);s.append(l,vv);i.addEventListener('pointerdown',mark);i.oninput=()=>{const x=+i.value;vv.textContent=show(x);fn(x)};w.append(s,i);return w}
const TABST={};
function tabs(p,key,list){const bar=document.createElement('div'),tc=document.createElement('div');bar.className='tabs';tc.className='tc';
  const show=i=>{TABST[key]=i;[...bar.children].forEach((b,k)=>b.classList.toggle('on',k===i));tc.textContent='';list[i][1](tc)};
  list.forEach(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>show(i);bar.append(b)});p.append(bar,tc);show(Math.min(TABST[key]||0,list.length-1))}
function closeTool(){if(tool==='tedit'){SO=null;CSEL=false;tool='';renderTL();panel()}else{tool='';panel()}}
function decoratePanel(){const p=$('#panel'),dock=$('#dock');dock.classList.toggle('open',!!tool||!!p.textContent.trim());if(!tool)return;
  const kids=[...p.childNodes],bd=document.createElement('div'),hd=document.createElement('div'),b=document.createElement('b'),ok=document.createElement('button'),e=TOOLS.find(a=>a[0]===tool);
  bd.className='pbody';kids.forEach(k=>bd.append(k));hd.className='phd';b.textContent=e?e[1]:'';ok.className='pok';ok.setAttribute('aria-label','Selesai');ok.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';ok.onclick=closeTool;hd.append(b,ok);p.append(hd,bd)}
function panel(){panelRaw();decoratePanel();fitCanvas()}
function fitCanvas(){const S=$('.stage');if(!S||!S.clientWidth||!S.clientHeight)return;const k=Math.min(S.clientWidth/cv.width,S.clientHeight/cv.height);cv.style.width=Math.floor(cv.width*k)+'px';cv.style.height=Math.floor(cv.height*k)+'px'}
function chip(txt,on,fn){const b=document.createElement('button');b.className='chip'+(on?' on':'');b.textContent=txt;b.onclick=fn;return b}
function reflow(){renderTL();seekTo(starts()[sel]||0)}
function panelRaw(){if(tool!=='fmt'&&cropOn)crClose();const p=$('#panel'),c=clips[sel];p.innerHTML='';
  hl();
  if(!tool){const ms=[...new Set(clips.filter(c=>c.missing).map(c=>c.file))];p.textContent=ms.length?'Pilih ulang video ini lewat Tambah: '+ms.join(', '):'';return}
  if(!['text','sticker','proj','fmt','tedit','cap'].includes(tool)&&!c){p.textContent='Pilih klip dulu di timeline.';return}
  if(tool==='trim')p.append(rng('Mulai',0,c.dur,.05,c.in,x=>{c.in=Math.min(x,c.out-.2);reflow()},f1),rng('Akhir',0,c.dur,.05,c.out,x=>{c.out=Math.max(x,c.in+.2);reflow()},f1));
  if(tool==='speed'){const rw=document.createElement('div');rw.className='row';[.5,1,1.5,2,3].forEach(n=>rw.append(chip(n+'x',c.speed===n,()=>{mark();c.speed=n;reflow();panel()})));p.append(rw,rng('Kecepatan',.25,4,.25,c.speed,x=>{c.speed=x;reflow()},x=>x+'x'))}
  if(tool==='vol'){const rw=document.createElement('div');rw.className='row';rw.append(chip('Senyap',c.vol===0,()=>{mark();c.vol=0;if(cur===sel)v.volume=0;queueSave();panel()}),chip('Normal',c.vol===1,()=>{mark();c.vol=1;if(cur===sel)v.volume=1;queueSave();panel()}));p.append(rw)}if(tool==='vol')p.append(rng('Volume',0,1,.05,c.vol,x=>{c.vol=x;if(cur===sel)v.volume=x;queueSave()},x=>Math.round(x*100)+'%'));
  if(tool==='filter'){const th=THC[c.url],ix=th&&th.f.length?Math.min(th.f.length-1,Math.round(c.in/th.iv)):-1,img=ix>=0?(th.f[ix]||th.f.find(Boolean)):'',r=document.createElement('div');r.className='ftr';
    FIL.forEach(([n,f])=>{const b=document.createElement('button'),i=document.createElement('i'),s=document.createElement('span');b.className='ft'+(c.filter===f?' on':'');if(img)i.style.backgroundImage='url('+img+')';else i.style.background='linear-gradient(135deg,#6a85b6,#bac8e0)';i.style.filter=f==='none'?'':f;s.textContent=n;b.append(i,s);
      b.onclick=()=>{mark();c.filter=f;[...r.children].forEach(e=>e.classList.toggle('on',e===b));queueSave()};r.append(b)});p.append(r)}
  if(tool==='fmt'){const L=s=>{const e=document.createElement('span');e.textContent=s;return e},R=(arr,on,fn)=>{const d=document.createElement('div');d.className='row';arr.forEach(([n,k])=>d.append(chip(n,on(k),()=>{fn(k);panel()})));return d},B=(t2,fn,g)=>{const b=document.createElement('button');b.className='btn'+(g?' ghost':'');b.textContent=t2;b.onclick=fn;return b};
    if(cropOn){const Pz=[['Bebas',0],['9:16',9/16],['16:9',16/9],['1:1',1],['4:5',.8],['3:4',.75],['4:3',4/3],['21:9',21/9]],rw=document.createElement('div');rw.className='row';
      rw.append(B('Terapkan',()=>{crApply();tool='';panel()}),B('Batal',()=>{crClose();tool='';panel()},1));
      p.append(L('Geser sudut atau sisi kotak putih untuk memotong format'),R(Pz,()=>false,k=>{const Rc=cv.width/cv.height;CR=!k?{x:0,y:0,w:1,h:1}:k>=Rc?{x:0,y:(1-Rc/k)/2,w:1,h:Rc/k}:{x:(1-k/Rc)/2,y:0,w:k/Rc,h:1};crDraw()}),rw)}
    else p.append(L('Ukuran kanvas: '+cv.width+'×'+cv.height),R([['Auto (ikuti video)',1]],()=>AUTO,()=>{mark();if(clips[0])autoFmt(clips[0]);else{AUTO=true;toast('Format otomatis aktif, berlaku saat video dipilih.')}queueSave()}),B('Potong format bebas',()=>{if(!clips.length)return toast('Tambah video dulu.');pause();crOpen();panel()}),
      L('Rasio siap pakai'),R(['9:16','16:9','1:1','4:5','3:4','4:3','21:9','2:3'].map(k=>[k,k]),k=>AR===k&&!AUTO,k=>{mark();setAR(k);queueSave()}),L('Resolusi (sisi pendek)'),R([360,480,540,720,1080].map(n=>[n+'p',n]),n=>RES===n,n=>{RES=n;setAR(AR,AUTO);queueSave()}),L('Format file ekspor'),R([['Otomatis','auto'],['MP4','mp4'],['WebM','webm']],k=>FMT===k,k=>FMT=k))}
  if(tool==='trim'){const rw=document.createElement('div');rw.className='row',s0=starts()[sel];
    rw.append(chip('Mulai dari playhead',false,()=>{if(t>s0+.1&&t<s0+len(c)-.1){mark();c.in+=(t-s0)*c.speed;reflow();panel()}}),chip('Akhir di playhead',false,()=>{if(t>s0+.1&&t<s0+len(c)-.1){mark();c.out=c.in+(t-s0)*c.speed;reflow();panel()}}));p.append(rw)}
  if(tool==='adj'){const A=(tc,k,lab,mn,mx,st,d,sh)=>tc.append(rng(lab,mn,mx,st,c[k]??d,x=>{c[k]=x;if(k==='zoom'||k==='op')kfSync(c,'v');queueSave()},sh||(x=>x+'%'))),
    T=(lab,k,fn)=>{const b=chip(lab,!!c[k],()=>{mark();c[k]=fn?fn(c[k]):!c[k];b.classList.toggle('on',!!c[k]);queueSave()});return b};
    tabs(p,'adj',[['Warna',tc=>{A(tc,'b','Kecerahan',50,150,1,100);A(tc,'k','Kontras',50,150,1,100);A(tc,'s','Saturasi',0,200,1,100);A(tc,'hue','Hue',-180,180,5,0,x=>x+'°');A(tc,'sep','Sepia',0,100,1,0);A(tc,'gry','Hitam putih',0,100,1,0)}],
      ['Efek',tc=>{A(tc,'blr','Blur',0,12,1,0,x=>x+' px');A(tc,'vig','Vinyet',0,90,5,0);A(tc,'fade','Fade masuk dan keluar',0,1.5,.1,0,x=>x+' dtk');A(tc,'op','Opasitas',0,100,1,100)}],
      ['Transform',tc=>{A(tc,'zoom','Zoom',20,400,5,100);const rw=document.createElement('div');rw.className='row';
        rw.append(chip('Reset posisi',false,()=>{mark();c.px=c.py=0;c.zoom=100;c.ang=0;kfSync(c,'v');queueSave();panel()}),T('Cermin','flip'),T('Terbalik','flipv'),T('Putar 90°','rot',x=>((x||0)+1)%4),T('Isi layar','fill'),T('Fade suara','afade'),
          chip('Terapkan ke semua',false,()=>{mark();clips.forEach(x=>Object.assign(x,{filter:c.filter,b:c.b,k:c.k,s:c.s,hue:c.hue,blr:c.blr,sep:c.sep,gry:c.gry,vig:c.vig}));toast('Diterapkan ke semua klip.');queueSave()}));tc.append(rw)}]])}
  if(tool==='sticker'){const r=document.createElement('div');r.className='row';
    ['😀','😍','😂','🔥','💯','❤️','✨','🎉','👍','😎','🥳','💥','⭐','🎬','🎵','🌈','😭','🤩','🙏','👏','💪','🫶','🎶','📍','🚀','💎','👑','🌟','🍿','😴'].forEach(e=>r.append(chip(e,false,()=>{mark();const st=Math.min(t,Math.max(0,total()-.5));texts.push({txt:e,s:st,d:Math.min(3,Math.max(.5,total()-st)),y:ty/100,z:.16,col:'#fff'});SO={k:'t',i:texts.length-1};CSEL=false;renderTL()})));
    p.append(r,rng('Posisi vertikal',10,90,5,ty,x=>ty=x,x=>x+'%'))}
  if(tool==='proj'){const L=s=>{const e=document.createElement('span');e.textContent=s;return e},r=document.createElement('div'),q=document.createElement('div');r.className=q.className='row';
    [['Hitam','#000'],['Putih','#fff'],['Abu','#2a2d31'],['Navy','#0b1d3a'],['Maroon','#4a0f1c'],['Hijau','#0e3b2e'],['Blur','blur']].forEach(([n,k])=>r.append(chip(n,BG===k,()=>{BG=k;queueSave();panel()})));
    [['Hemat',2],['Standar',4],['Tinggi',8]].forEach(([n,m])=>q.append(chip(n,Q===m,()=>{Q=m;panel()})));const f=document.createElement('div'),w=document.createElement('input');f.className='row';[24,30,60].forEach(n=>f.append(chip(n+' fps',FPS===n,()=>{FPS=n;panel()})));w.type='text';w.placeholder='Watermark (opsional)';w.value=WM;w.maxLength=30;w.oninput=()=>WM=w.value;p.append(L('Latar'),r,L('Kualitas ekspor'),q,L('Frame rate'),f,L('Watermark'),w)}
  if(tool==='tedit'&&TS()){const x=TS(),stk=/\p{Extended_Pictographic}/u.test(x.txt)&&(x.z||0)>=.12,sv=()=>queueSave(),
    RG=(tc,lab,mn,mx,st,val,fn,sh)=>tc.append(rng(lab,mn,mx,st,val,v2=>{fn(v2);if(lab!=='Durasi')kfSync(x,'t');sv()},sh)),
    grp=(tc,arr,key)=>{const r=document.createElement('div'),cu=x[key]||(key==='f'?'system-ui,sans-serif':'');r.className='row';arr.forEach(([n,k])=>{const b=chip(n,cu===k,()=>{mark();x[key]=k;[...r.children].forEach(e=>e.classList.toggle('on',e===b));sv()});r.append(b)});tc.append(r)},L=[];
    if(!stk)L.push(['Teks',tc=>{const r=document.createElement('div'),i=document.createElement('input'),col=document.createElement('input');r.className='row';i.type='text';i.value=x.txt;i.maxLength=60;i.addEventListener('focus',mark);
      i.oninput=()=>{x.txt=i.value||' ';const e=TE[SO.i],l=e&&e.querySelector('.lbl');if(l)l.textContent=x.txt;sv()};col.type='color';col.value=x.col||'#ffffff';col.oninput=()=>{x.col=col.value;sv()};r.append(i,col);tc.append(r)}]);
    L.push(['Gaya',tc=>{RG(tc,'Ukuran',3,stk?50:30,1,Math.round((x.z||.07)*100),v2=>x.z=v2/100,v2=>v2);
      if(!stk){grp(tc,[['Tebal','system-ui,sans-serif'],['Serif','Georgia,serif'],['Mono','ui-monospace,monospace'],['Tulisan','cursive']],'f');const T2=(lab,k)=>{const b=chip(lab,!!x[k],()=>{mark();x[k]=!x[k];b.classList.toggle('on',!!x[k]);sv()});return b},r2=document.createElement('div');r2.className='row';r2.append(T2('Kotak latar','bg'),T2('HURUF BESAR','u'));tc.append(r2)}}]);
    L.push(['Posisi',tc=>{RG(tc,'Posisi vertikal',5,95,5,Math.round(x.y*100),v2=>x.y=v2/100,v2=>v2+'%');RG(tc,'Posisi horizontal',5,95,5,Math.round((x.x??.5)*100),v2=>x.x=v2/100,v2=>v2+'%');
      RG(tc,'Durasi',.5,Math.max(1,total()),.1,+x.d.toFixed(1),v2=>{x.d=v2;TR=rowsFor();layoutTL()},v2=>v2+' dtk')}]);
    L.push(['Animasi',tc=>grp(tc,[['Tanpa animasi',''],['Fade','fade'],['Naik','up']],'an')]);
    tabs(p,'tedit',L)}
  if(tool==='cap'){const L=s=>{const e=document.createElement('span');e.textContent=s;return e},r=document.createElement('div'),r2=document.createElement('div'),go=document.createElement('button'),st=document.createElement('div');r.className=r2.className='row';
    [['Otomatis',''],['Indonesia','indonesian'],['Inggris','english'],['Melayu','malay']].forEach(([n,k])=>{const b=chip(n,CAPL===k,()=>{CAPL=k;[...r.children].forEach(e=>e.classList.toggle('on',e===b))});r.append(b)});
    [['Cepat','Xenova/whisper-tiny'],['Akurat','Xenova/whisper-base']].forEach(([n,k])=>{const b=chip(n,CAPM===k,()=>{CAPM=k;[...r2.children].forEach(e=>e.classList.toggle('on',e===b))});r2.append(b)});
    go.className='btn';go.textContent=capOn?'Hentikan':'Buat keterangan dari video';go.onclick=()=>capOn?capStop():autoCap();st.id='capst';st.className='fl';st.textContent=CAPS;
    p.append(L('Bahasa dalam video'),r,L('Kualitas pengenalan'),r2,go,st,L('Memakai suara dari video itu sendiri, bukan mikrofon. Pertama kali mengunduh model puluhan MB dan butuh internet. Diproses di HP, hasilnya bisa diedit.'),chip('Hapus semua keterangan',false,()=>{mark();texts=texts.filter(x=>!x.cap);SO=null;renderTL();toast('Keterangan dihapus.')}))}
  if(tool==='text'){const r=document.createElement('div');r.className='row';const i=document.createElement('input');i.type='text';i.placeholder='Tulis teks';i.maxLength=60;const col=document.createElement('input');col.type='color';col.value='#ffffff';const b=document.createElement('button');b.className='btn';b.textContent='Tambah';
    b.onclick=()=>{const s=i.value.trim();if(!s||!clips.length)return;const st=Math.min(t,Math.max(0,total()-.5));mark();texts.push({txt:s,s:st,d:Math.min(tdur,Math.max(.5,total()-st)),y:ty/100,x:txx/100,z:tz/100,bg:tbg,f:tf,u:tup,an:tan,col:col.value});SO={k:'t',i:texts.length-1};CSEL=false;tool='tedit';renderTL();panel()};
    r.append(i,col,b);const cb=chip('Kotak latar',tbg,()=>{tbg=!tbg;cb.classList.toggle('on',tbg)});
    const FO=[['Tebal','system-ui,sans-serif'],['Serif','Georgia,serif'],['Mono','ui-monospace,monospace'],['Tulisan','cursive']],fr=document.createElement('div'),ar2=document.createElement('div');fr.className=ar2.className='row';
    FO.forEach(([n,f])=>{const b=chip(n,tf===f,()=>{tf=f;[...fr.children].forEach(e=>e.classList.toggle('on',e===b))});fr.append(b)});
    [['Tanpa animasi',''],['Fade','fade'],['Naik','up']].forEach(([n,k])=>{const b=chip(n,tan===k,()=>{tan=k;[...ar2.children].forEach(e=>e.classList.toggle('on',e===b))});ar2.append(b)});
    const up=chip('HURUF BESAR',tup,()=>{tup=!tup;up.classList.toggle('on',tup)});p.append(r,rng('Ukuran',3,18,1,tz,x=>tz=x,x=>x),rng('Posisi vertikal',10,90,5,ty,x=>ty=x,x=>x+'%'),rng('Posisi horizontal',10,90,5,txx,x=>txx=x,x=>x+'%'),rng('Durasi',.5,8,.5,tdur,x=>tdur=x,x=>x+' dtk'),cb,up,fr,ar2);
    if(texts.length){const l=document.createElement('div');l.className='row';texts.forEach((x,k)=>l.append(chip(x.txt+' ✕',false,()=>{mark();texts.splice(k,1);renderTL();panel()})));p.append(l)}}}

/* actions */
function addClip(f){return new Promise(r=>{const u=URL.createObjectURL(f),m=document.createElement('video');m.preload='metadata';m.onloadedmetadata=()=>{const c={vw:m.videoWidth,vh:m.videoHeight,url:u,file:f.name,size:f.size,name:f.name.replace(/\.[^.]+$/,''),dur:m.duration,in:0,out:m.duration,speed:1,vol:1,filter:'none'};clips.push(c);if(AUTO&&clips.length===1)autoFmt(c);upload([c],f);r()};m.onerror=()=>{toast('File tidak bisa dibaca: '+f.name);r()};m.src=u})}
$('#file').onchange=async e=>{const had=clips.length;for(const f of e.target.files){const ms=clips.filter(c=>c.missing&&c.file===f.name&&c.size===f.size);if(ms.length){const u=URL.createObjectURL(f);ms.forEach(m=>{m.url=u;m.missing=false});cur=-1;if(!ms[0].path)upload(ms,f)}else await addClip(f)}e.target.value='';if(sel<0&&clips.length)sel=0;renderTL();panel();if(clips.length)seekTo(had?t:0);const mm=clips.filter(c=>c.missing);if(mm.length)toast('Masih perlu dipilih: '+[...new Set(mm.map(c=>c.file))].join(', '))};
$('#first').onclick=()=>$('#file').click();
function split(){if(sel<0)return toast('Pilih klip dulu.');const c=clips[sel],st=starts()[sel],l=t-st;if(t<st||l<.15||l>len(c)-.15)return toast('Geser garis kuning ke tengah klip.');pause();mark();const s=c.in+l*c.speed;clips.splice(sel+1,0,{...c,in:s});c.out=s;renderTL();seekTo(t)}
function del(){if(sel<0)return toast('Pilih klip dulu.');pause();mark();clips.splice(sel,1);sel=Math.min(sel,clips.length-1);cur=-1;if(!clips.length){v.removeAttribute('src');t=0;cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height)}renderTL();panel();if(clips.length)seekTo(Math.min(t,total()))}
const SETS={base:['edit','text','sticker','cap','fmt','proj','grid','loop'],clip:['back','split','trim','speed','vol','adj','filter','join','dup','del'],text:['back','tedit','tdup','tdel']};
function hl(){const kb=$('#kfb');if(kb){kb.classList.toggle('on',kfOn());kb.classList.toggle('dim',!(SO||CSEL))}document.querySelectorAll('.tb').forEach(b=>b.classList.toggle('on',b.dataset.t===tool||(b.dataset.t==='grid'&&!gd.hidden)||(b.dataset.t==='loop'&&LOOP)||(b.dataset.t==='kf'&&kfOn())))}
function togGrid(){gd.hidden=!gd.hidden;hl()}
function togLoop(){LOOP=!LOOP;hl()}
function toolAct(k){if(k==='edit'){if(!clips.length)return toast('Tambah video dulu.');sel=cur>=0?cur:Math.max(0,sel);CSEL=true;SO=null;renderTL();return panel()}
  if(k==='back'){SO=null;CSEL=false;tool='';return renderTL()}if(k==='kf')return kfToggle();if(k==='grid')return togGrid();if(k==='loop')return togLoop();if(k==='add')return $('#file').click();if(k==='split')return split();if(k==='del')return del();if(k==='dup')return dup();if(k==='join')return join();if(k==='tdup')return tdup();if(k==='tdel')return tdel();tool=tool===k?'':k;panel()}
function renderTools(){const ctx=TS()?'text':CSEL?'clip':'base',ok={text:['tedit'],clip:SETS.clip,base:['text','sticker','cap','fmt','proj']}[ctx],old=tool;
  if(tool&&!ok.includes(tool))tool='';
  const T=$('#tools');if(T.dataset.c!==ctx){T.dataset.c=ctx;T.innerHTML='';T.scrollLeft=0;SETS[ctx].forEach(k=>{const e=TOOLS.find(a=>a[0]===k),b=document.createElement('button');b.className='tb';b.dataset.t=k;b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+e[2]+'"/></svg>'+e[1];b.onclick=()=>toolAct(k);T.append(b)})}
  if(tool!==old)panel();else hl()}
function tdup(){const x=TS();if(!x)return;mark();texts.push({...x,x:Math.min(.9,(x.x??.5)+.06),y:Math.min(.95,x.y+.06)});SO={k:'t',i:texts.length-1};renderTL()}
function tdel(){if(!TS())return;mark();texts.splice(SO.i,1);SO=null;renderTL()}
Object.keys(SZ).forEach(k=>{const b=chip(k,k==='9:16',()=>{setAR(k);queueSave()});b.dataset.k=k;$('#ar').append(b)});

function setAR(k,keep){AR=k;if(!keep)AUTO=false;const[a,b]=k.split(':').map(Number),s=RES;let w=a>=b?s*a/b:s,h=a>=b?s:s*b/a;const m=Math.max(w,h);if(m>1920){w*=1920/m;h*=1920/m}cv.width=Math.round(w/2)*2;cv.height=Math.round(h/2)*2;document.querySelectorAll('#ar .chip').forEach(x=>x.classList.toggle('on',x.dataset.k===k));const S=$('.stage');if(S){S.style.setProperty('--w',cv.width);S.style.setProperty('--h',cv.height)}fitCanvas()}

/* export */
async function save(blob,ext){const name=(pname||'klip').replace(/[^\w\- ]/g,'')+'-'+Date.now().toString(36)+'.'+ext;
  try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:name,data:blob});toast('Video disimpan.');return}}catch(e){if(e&&e.code==='declined')return}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();$('#rv').src=u;$('#ro').hidden=false}
async function doExport(){
  if(!clips.length)return toast('Tambah video dulu.');if(clips.some(c=>c.missing))return toast('Pilih ulang video yang hilang dulu.');if(exporting)return;pause();initAudio();
  const mt=['video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].filter(m=>FMT==='auto'||m.includes(FMT)).find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
  if(!mt)return toast('Browser ini belum mendukung ekspor video.');
  let stream;try{stream=cv.captureStream(FPS)}catch(e){return toast('Ekspor belum bisa untuk video dari cloud (CORS). Kabari aku.')}if(dest)dest.stream.getAudioTracks().forEach(a=>stream.addTrack(a));
  const chunks=[],rec=new MediaRecorder(stream,{mimeType:mt,videoBitsPerSecond:Q*1e6}),ext=mt.startsWith('video/mp4')?'mp4':'webm';
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  exporting={rec,cancel:false};
  rec.onstop=()=>{const ex=exporting;exporting=null;$('#xo').hidden=true;if(!ex||ex.cancel)return;save(new Blob(chunks,{type:mt.split(';')[0]}),ext)};
  $('#xp').style.width='0';$('#xo').hidden=false;seekTo(0);rec.start(250);setTimeout(play,150)}
$('#exp').onclick=()=>{if(!clips.length)return toast('Tambah video dulu.');dlg('export')};
$('#xc').onclick=()=>{if(exporting){exporting.cancel=true;pause();exporting.rec.stop()}};
$('#rc').onclick=()=>{$('#ro').hidden=true;$('#rv').removeAttribute('src')};

/* penyimpanan di HP (IndexedDB): proyek + video, tanpa login */
const idb=new Promise((res,rej)=>{const r=indexedDB.open('klip',2);r.onupgradeneeded=()=>{const d=r.result;['media','proj'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});idb.catch(()=>{});
async function idbOp(st,mode,fn){try{const d=await idb;return await new Promise(r=>{const q=fn(d.transaction(st,mode).objectStore(st));q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}
const mPut=f=>idbOp('media','readwrite',s=>s.put(f,f.name+'|'+f.size)),mGet=k=>idbOp('media','readonly',s=>s.get(k)),mDel=k=>idbOp('media','readwrite',s=>s.delete(k));
const pPut=p=>idbOp('proj','readwrite',s=>s.put(p,p.id)),pGet=id=>idbOp('proj','readonly',s=>s.get(id)),pAll=()=>idbOp('proj','readonly',s=>s.getAll()),pDel=id=>idbOp('proj','readwrite',s=>s.delete(id));
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
v.onerror=()=>{ld=false;if(v.getAttribute('src'))toast('Video tidak bisa diputar.')};
const snap=()=>({id:pid,name:pname||'Proyek tanpa judul',bg:BG,clips:clips.map(({url,up,missing,...r})=>r),texts:texts.map(x=>({...x})),ar:AR,res:RES,fps:FPS,mute:MUTE,auto:AUTO,thumb:tb(),updated:Date.now()});
async function saveNow(){if(!pid||loading)return;if(!clips.length&&!saved)return;const r=await pPut(snap());saved=true;$('#sv').textContent=r==null?'Gagal simpan':'Tersimpan'}
function queueSave(){if(!pid||loading)return;if(!clips.length&&!saved)return;$('#sv').textContent='Menyimpan...';clearTimeout(saveT);saveT=setTimeout(saveNow,600)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(saveT);saveNow()}});
$('#pn').oninput=e=>{pname=e.target.value;queueSave()};
function resetState(){pause();SO=null;CSEL=false;clips=[];texts=[];sel=-1;cur=-1;t=0;tool='';ld=false;HS.length=RS.length=0;BG='#000';RES=540;FPS=30;MUTE=false;v.removeAttribute('src');cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);tl.scrollLeft=0;setAR('9:16');AUTO=true;SO=null;if(cropOn)crClose()}
function openEditor(){muteUI();$('#home').hidden=true;$('#ed').hidden=false;$('#pn').value=pname;$('#sv').textContent='';renderTL();panel();sizeSp();fitCanvas()}
function dlg(mode,after){
  const nw=mode==='new',S={name:nw?'':pname,ar:nw?'auto':(AUTO?'auto':AR),res:nw?720:RES,fps:nw?30:FPS,fmt:FMT,q:Q,files:[]};
  const o=document.createElement('div');o.className='ov';o.id='dg';const c=document.createElement('div');c.className='card dgc';o.append(c);o.onclick=e=>{if(e.target===o)o.remove()};
  const E=(t,cl,tx)=>{const e=document.createElement(t);if(cl)e.className=cl;if(tx)e.textContent=tx;return e};
  const grp=(title,items,key)=>{const r=E('div','row');items.forEach(([n,v2])=>{const b=chip(n,S[key]===v2,()=>{S[key]=v2;[...r.children].forEach(x=>x.classList.toggle('on',x===b));info()});r.append(b)});c.append(E('div','lb',title),r)};
  c.append(E('h3','',nw?'Proyek baru':mode==='export'?'Ekspor video':'Pengaturan video'));
  const nmI=E('input');nmI.type='text';nmI.placeholder=nw?'Nama proyek (opsional)':'Nama file';nmI.maxLength=40;nmI.value=S.name;c.append(E('div','lb',mode==='export'?'Nama file':'Nama proyek'),nmI);
  if(nw){const fi=E('input');fi.type='file';fi.accept='video/*';fi.multiple=true;fi.hidden=true;const fl=E('div','fl','Belum ada video dipilih'),pb=E('button','btn ghost','Pilih video dari galeri');pb.onclick=()=>fi.click();
    fi.onchange=()=>{S.files=[...fi.files];fl.textContent=S.files.length?S.files.length+' video: '+S.files.map(f=>f.name).join(', '):'Belum ada video dipilih'};c.append(E('div','lb','Video'),pb,fl,fi)}
  grp('Format video (rasio)',[['Auto (ikuti video)','auto'],['9:16','9:16'],['16:9','16:9'],['1:1','1:1'],['4:5','4:5'],['3:4','3:4'],['4:3','4:3'],['21:9','21:9']],'ar');
  grp('Resolusi',[360,480,540,720,1080].map(n=>[n+'p',n]),'res');
  grp('Frame rate',[24,30,60].map(n=>[n+' fps',n]),'fps');
  if(!nw){grp('Format file',[['Otomatis','auto'],['MP4','mp4'],['WebM','webm']],'fmt');grp('Kualitas',[['Hemat',2],['Standar',4],['Tinggi',8]],'q')}
  const inf=E('div','fl');c.append(inf);
  function info(){if(nw){inf.textContent='';return}const d=total();inf.textContent='Durasi '+fmt(d)+', perkiraan ukuran sekitar '+(S.q*d/8).toFixed(1)+' MB. Ekspor berjalan real-time, layar harus tetap menyala.'}info();
  const ac=E('div','acts'),ok=E('button','btn',nw?'Mulai mengedit':mode==='export'?'Ekspor':'Terapkan'),cn=E('button','btn ghost','Batal');cn.onclick=()=>o.remove();
  ok.onclick=()=>{
    if(nw){if(!S.files.length)return toast('Pilih video dulu.');o.remove();newProject();pname=nmI.value.trim();$('#pn').value=pname;RES=S.res;FPS=S.fps;
      if(S.ar==='auto'){AUTO=true;setAR('9:16',true)}else setAR(S.ar);
      if(after){tool=after;CSEL=SETS.clip.includes(after);panel()}
      const fi=$('#file'),dt=new DataTransfer();S.files.forEach(f=>dt.items.add(f));fi.files=dt.files;fi.onchange({target:fi})}
    else{pname=nmI.value.trim();$('#pn').value=pname;RES=S.res;FPS=S.fps;FMT=S.fmt;Q=S.q;
      if(S.ar==='auto'){if(clips[0])autoFmt(clips[0]);else AUTO=true}else setAR(S.ar);o.remove();queueSave();if(mode==='export')doExport()}};
  ac.append(ok,cn);c.append(ac);document.body.append(o)}
function newProject(){resetState();pname='';saved=false;pid=uid();openEditor()}
function upload(list,f){mPut(f).then(r=>{if(r==null)toast('Video tidak bisa disimpan di HP. Penyimpanan penuh?')})}
async function openProject(id){loading=true;try{const p=await pGet(id);if(!p)throw 0;
  resetState();pid=id;saved=true;pname=p.name||'';BG=p.bg||'#000';RES=p.res||540;FPS=p.fps||30;MUTE=!!p.mute;clips=(p.clips||[]).map(c=>({...c,url:null,missing:true}));texts=p.texts||[];setAR(p.ar||'9:16');AUTO=!!p.auto;sel=clips.length?0:-1;
  const urls={};for(const c of clips){const k=c.file+'|'+c.size;if(!(k in urls)){const bl=await mGet(k);urls[k]=bl?URL.createObjectURL(bl):null}if(urls[k]){c.url=urls[k];c.missing=false}}
  openEditor();if(clips.length)seekTo(0);if(clips.some(c=>c.missing))toast('Sebagian video sudah tidak ada di HP ini. Pilih ulang lewat Tambah.')}catch(e){toast('Gagal membuka proyek.')}loading=false}
function showHome(){pause();clearTimeout(saveT);$('#ed').hidden=true;$('#home').hidden=false;saveNow().then(loadList)}
async function cleanMedia(p){const rest=(await pAll())||[],used=new Set();rest.forEach(q=>(q.clips||[]).forEach(c=>used.add(c.file+'|'+c.size)));(p.clips||[]).forEach(c=>{const k=c.file+'|'+c.size;if(!used.has(k))mDel(k)})}
function card(id,p){const dur=(p.clips||[]).reduce((a,c)=>a+(c.out-c.in)/c.speed,0),d=document.createElement('div');d.className='pc';
  const th=document.createElement('div');th.className='pt';const b=document.createElement('b');b.textContent=fmt(dur);const s=document.createElement('span');s.textContent=p.ar||'9:16';th.append(b,s);if(p.thumb)th.style.backgroundImage='url('+p.thumb+')';
  const n=document.createElement('div');n.className='pnm';n.textContent=p.name||'Proyek tanpa judul';
  const m=document.createElement('div');m.className='pm';const dt=document.createElement('span');dt.textContent=(p.clips||[]).length+' klip, '+new Date(p.updated||Date.now()).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
  const x=document.createElement('button');x.className='px';x.textContent='Hapus';let arm=0;
  x.onclick=async e=>{e.stopPropagation();if(!arm){arm=1;x.textContent='Yakin?';setTimeout(()=>{arm=0;x.textContent='Hapus'},2500);return}await pDel(id);d.remove();cleanMedia(p)};
  const cp=document.createElement('button');cp.className='px';cp.textContent='Salin';cp.onclick=async e=>{e.stopPropagation();await pPut({...p,id:uid(),name:(p.name||'Proyek')+' (salinan)',updated:Date.now()});loadList()};m.append(dt,cp,x);d.append(th,n,m);d.onclick=()=>openProject(id);return d}
function usage(){let u=$('#us');if(!u){u=document.createElement('p');u.id='us';u.className='tag';$('#home').append(u)}if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(e=>{u.textContent='Memori terpakai '+Math.round(e.usage/1048576)+' MB dari sekitar '+Math.round(e.quota/1048576)+' MB'})}
function tb(){try{if(!clips.length)return null;const k=Math.min(1,200/Math.max(cv.width,cv.height)),c2=document.createElement('canvas');c2.width=Math.round(cv.width*k);c2.height=Math.round(cv.height*k);c2.getContext('2d').drawImage(cv,0,0,c2.width,c2.height);return c2.toDataURL('image/jpeg',.6)}catch(e){return null}}
function mini(p){const b=document.createElement('button');b.className='mini press';if(p.thumb)b.style.backgroundImage='url('+p.thumb+')';const s=document.createElement('span');s.textContent=p.name||'Proyek tanpa judul';b.append(s);b.onclick=()=>openProject(p.id);return b}
async function loadList(){usage();const arr=((await pAll())||[]).sort((a,b)=>(b.updated||0)-(a.updated||0)),L=$('#list'),S=$('#strip');L.innerHTML='';S.innerHTML='';
  if(!arr.length)L.innerHTML='<p>Belum ada proyek. Mulai dengan Video baru.</p>';else arr.forEach(p=>L.append(card(p.id,p)));
  S.hidden=!arr.length;arr.slice(0,8).forEach(p=>S.append(mini(p)));$('#contn').textContent=arr[0]?(arr[0].name||'Proyek tanpa judul'):'Belum ada proyek';$('#cont').dataset.id=arr[0]?arr[0].id:''}
function showTab(n){['Edit','Proj','Info'].forEach(k=>{$('#tab'+k).hidden=k!==n});document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===n));if(n==='Info')navigator.storage&&navigator.storage.persisted&&navigator.storage.persisted().then(pe=>{$('#ps').textContent=pe?'Penyimpanan terkunci: aman dari pembersihan otomatis.':'Penyimpanan belum terkunci: browser bisa membersihkan saat memori hampir penuh.'}).catch(()=>{})}
function quick(k){dlg('new',k)}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
$('#pillb').onclick=()=>showTab('Info');
$('#cont').onclick=()=>{const id=$('#cont').dataset.id;id?openProject(id):toast('Belum ada proyek.')};
const ic=k=>(TOOLS.find(x=>x[0]===k)||[])[2]||'';
[['Potong','trim'],['Gabung','join'],['Kecepatan','speed'],['Filter','filter'],['Teks','text'],['Stiker','sticker'],['Format','fmt'],['Latar','proj'],['Suara','vol']].forEach(([n,k],i)=>{const b=document.createElement('button');b.className='tile';b.style.setProperty('--i',i);b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+ic(k)+'"/></svg>'+n;b.onclick=()=>quick(k==='join'?'':k);$('#tiles').append(b)});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.press,.tile,.mini');if(!b)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)/2,s=document.createElement('span');s.className='rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.append(s);setTimeout(()=>s.remove(),650)});

function nxt(){const n=clips[cur+1],c=clips[cur];if(n.url&&n.url===c.url&&n.speed===c.speed&&Math.abs(n.in-v.currentTime)<.25){cur++;v.volume=n.vol;return}goto(cur+1,0)}
function mv(d){if(sel<0)return toast('Pilih klip dulu.');const k=sel+d;if(k<0||k>=clips.length)return;pause();mark();[clips[sel],clips[k]]=[clips[k],clips[sel]];sel=k;cur=-1;renderTL();seekTo(starts()[sel])}
function join(){if(sel<0||sel>=clips.length-1)return toast('Pilih klip yang punya klip di kanannya.');const a=clips[sel],b=clips[sel+1];if(a.url!==b.url||Math.abs(a.out-b.in)>.05||a.speed!==b.speed)return toast('Hanya klip hasil pisah yang bisa digabung.');pause();mark();a.out=b.out;clips.splice(sel+1,1);cur=-1;renderTL();seekTo(starts()[sel])}
function step(s){pause();seekTo(Math.max(0,Math.min(total(),t+s)))}
function jump(d){const st=[...starts(),total()],r=d<0?st.filter(x=>x<t-.05).pop():st.find(x=>x>t+.05);pause();seekTo(r??(d<0?0:total()))}
function zt(m){PPS=Math.max(16,Math.min(160,PPS*m));renderTL();tl.scrollLeft=t*PPS}
const bb=(l,fn)=>{const b=document.createElement('button');b.className='chip';b.textContent=l;b.onclick=fn;return b},gd=document.createElement('div');gd.id='grid';gd.hidden=true;$('.stage').append(gd);
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||$('#ed').hidden)return;if(e.code==='Space'){e.preventDefault();$('#pl').click()}else if(e.key==='s')split();else if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1);else if(e.key==='Delete')del();else if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();undo()}});
const sn=()=>JSON.stringify({c:clips,t:texts,a:AR,r:RES});
function mark(){const s=sn();if(HS[HS.length-1]===s)return;HS.push(s);if(HS.length>50)HS.shift();RS.length=0;ur()}
function restore(s){const o=JSON.parse(s);pause();clips=o.c;texts=o.t;if(o.a&&o.a!==AR){RES=o.r||RES;setAR(o.a,true)}SO=null;sel=Math.min(sel,clips.length-1);cur=-1;renderTL();panel();seekTo(Math.min(t,total()))}
function undo(){if(!HS.length)return toast('Tidak ada yang bisa diurungkan.');RS.push(sn());restore(HS.pop());ur()}
function redo(){if(!RS.length)return toast('Tidak ada yang bisa diulangi.');HS.push(sn());restore(RS.pop());ur()}
function dup(){if(sel<0)return toast('Pilih klip dulu.');pause();mark();clips.splice(sel+1,0,{...clips[sel]});sel++;renderTL();seekTo(starts()[sel])}
const ub=bb('↶',undo),rb=bb('↷',redo);ub.setAttribute('aria-label','Urungkan');rb.setAttribute('aria-label','Ulangi');{const E=c=>{const d=document.createElement('div');d.className=c;return d},B=$('.bar'),plE=$('#pl'),l=E('bl'),c=E('bc'),r=E('br'),b0=bb('⏮',()=>{pause();seekTo(0)}),b1=bb('⏭',()=>{pause();seekTo(total())}),f=bb('',()=>{const s=$('.stage');s.requestFullscreen&&s.requestFullscreen()});
  f.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';f.classList.add('ic');f.setAttribute('aria-label','Layar penuh');const kb=bb('',kfToggle);kb.id='kfb';kb.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 4l6 8-6 8-6-8z"/></svg>';kb.classList.add('ic');kb.setAttribute('aria-label','Keyframe');b0.setAttribute('aria-label','Ke awal');b1.setAttribute('aria-label','Ke akhir');
  B.textContent='';l.append(f,kb);c.append(b0,plE,b1);r.append(ub,rb);B.append(l,c,r)
  const th=$('#thd'),mb=document.createElement('button'),tb2=document.createElement('button');mb.className='thb';mb.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9a4 4 0 010 6"/></svg><span>Bisukan audio</span>';mb.onclick=()=>{MUTE=!MUTE;muteUI();queueSave()};
  tb2.className='thb mini';tb2.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg>';tb2.setAttribute('aria-label','Teks');tb2.onclick=()=>{SO=null;CSEL=false;tool='text';renderTL();panel()};th.append(mb,tb2)}
function muteUI(){const b=document.querySelector('#thd .thb');if(b){b.classList.toggle('on',MUTE);b.lastChild.textContent=MUTE?'Suara mati':'Bisukan audio'}if(G)G.gain.value=MUTE?0:1}
{const ab=document.createElement('button');ab.className='addb';ab.textContent='+';ab.setAttribute('aria-label','Tambah video');ab.onclick=()=>$('#file').click();$('.tlw').append(ab);ADDB=ab}
$('#rs').onclick=()=>dlg('settings');
setInterval(()=>{const k=kfOn();if(k!==KFL){KFL=k;hl()}const rs=$('#rs');if(rs&&rs.dataset.v!=RES){rs.dataset.v=RES;rs.textContent=RES+'p ▾'}},200);
let pz=null;const pdist=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)||1;
function applyZoom(){RK='';layoutTL();clips.forEach((c,i)=>{if(CE[i]&&c.url)strip(CE[i],c)});lane.querySelectorAll('.kfm').forEach(m=>{m.style.left=m._t*PPS-7+'px'})}
tl.addEventListener('touchstart',e=>{if(e.touches.length===2){pz={d:pdist(e),p:PPS,n:PPS,raf:0};tl.style.overflowX='hidden'}else pz=null},{passive:true});
tl.addEventListener('touchmove',e=>{if(e.touches.length!==2||!pz)return;e.preventDefault();pz.n=Math.max(8,Math.min(240,pz.p*pdist(e)/pz.d));if(pz.raf)return;pz.raf=requestAnimationFrame(()=>{if(!pz)return;pz.raf=0;const tt=t;PPS=pz.n;applyZoom();tl.scrollLeft=tt*PPS})},{passive:false});
const pzEnd=e=>{if(e.touches.length<2){pz=null;tl.style.overflowX=''}};tl.addEventListener('touchend',pzEnd);tl.addEventListener('touchcancel',pzEnd);
['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault()));
function ur(){ub.style.opacity=HS.length?1:.4;rb.style.opacity=RS.length?1:.4}ur();
const TB=[],P=new Map();let GD={},TAP=null;cv.style.touchAction='none';
const cr=document.createElement('div');cr.id='crop';cr.hidden=true;cr.innerHTML='<i></i><i></i><i></i><i></i>';$('.stage').append(cr);
let CR={x:0,y:0,w:1,h:1},cm=null;
function autoFmt(c){const o=(c.rot||0)%2,w=o?c.vh:c.vw,h=o?c.vw:c.vh;if(!w||!h)return;const g=(a,b)=>b?g(b,a%b):a,d=g(w,h);setAR((w/d)+':'+(h/d),true);AUTO=true}
function crView(){const r=cv.getBoundingClientRect(),s=$('.stage').getBoundingClientRect(),k=Math.min(r.width/cv.width,r.height/cv.height),cw=cv.width*k,ch=cv.height*k;return{ox:r.left-s.left+(r.width-cw)/2,oy:r.top-s.top+(r.height-ch)/2,cw,ch}}
function crDraw(){const v2=crView();Object.assign(cr.style,{left:v2.ox+CR.x*v2.cw+'px',top:v2.oy+CR.y*v2.ch+'px',width:CR.w*v2.cw+'px',height:CR.h*v2.ch+'px'})}
function crOpen(){cropOn=true;SO=null;CR={x:0,y:0,w:1,h:1};cr.hidden=false;crDraw()}
function crClose(){cropOn=false;cr.hidden=true}
function crApply(){const W=cv.width,H=cv.height,{x:rx,y:ry,w:rw,h:rh}=CR,g=(a,b)=>b?g(b,a%b):a,A=Math.max(1,Math.round(rw*W)),B=Math.max(1,Math.round(rh*H)),d=g(A,B);mark();
  const old=clips.map(c=>{const o=(c.rot||0)%2,ew=o?(c.vh||H):(c.vw||W),eh=o?(c.vw||W):(c.vh||H);return(c.fill?Math.max:Math.min)(W/ew,H/eh)});
  setAR((A/d)+':'+(B/d));const Wn=cv.width,Hn=cv.height,k=Wn/(rw*W);
  clips.forEach((c,i)=>{const o=(c.rot||0)%2,ew=o?(c.vh||Hn):(c.vw||Wn),eh=o?(c.vw||Wn):(c.vh||Hn),fn=(c.fill?Math.max:Math.min)(Wn/ew,Hn/eh);c.zoom=(c.zoom||100)*old[i]*k/fn;c.px=(.5+(c.px||0)-rx-rw/2)/rw;c.py=(.5+(c.py||0)-ry-rh/2)/rh});
  texts.forEach(x=>{x.x=((x.x??.5)-rx)/rw;x.y=(x.y-ry)/rh;x.z=(x.z||.07)/rw});
  crClose();renderTL();queueSave();toast('Format dipotong.')}
cr.addEventListener('pointerdown',e=>{e.preventDefault();try{cr.setPointerCapture(e.pointerId)}catch(_){}const b=cr.getBoundingClientRect(),m=Math.min(30,b.width/3,b.height/3),l=e.clientX-b.left<m,r=b.right-e.clientX<m,t2=e.clientY-b.top<m,bt=b.bottom-e.clientY<m;cm={l,r,t:t2,b:bt,mv:!(l||r||t2||bt),x:e.clientX,y:e.clientY,s:{...CR}}});
cr.addEventListener('pointermove',e=>{if(!cm)return;const v2=crView(),dx=(e.clientX-cm.x)/v2.cw,dy=(e.clientY-cm.y)/v2.ch,s=cm.s,mn=.08;let{x,y,w,h}=s;
  if(cm.mv){x=Math.min(1-w,Math.max(0,s.x+dx));y=Math.min(1-h,Math.max(0,s.y+dy))}
  else{if(cm.l){const nx=Math.min(s.x+s.w-mn,Math.max(0,s.x+dx));w=s.x+s.w-nx;x=nx}if(cm.r)w=Math.min(1-s.x,Math.max(mn,s.w+dx));if(cm.t){const ny=Math.min(s.y+s.h-mn,Math.max(0,s.y+dy));h=s.y+s.h-ny;y=ny}if(cm.b)h=Math.min(1-s.y,Math.max(mn,s.h+dy))}
  CR={x,y,w,h};crDraw()});
cr.addEventListener('pointerup',()=>cm=null);cr.addEventListener('pointercancel',()=>cm=null);
function obj(){return SO?(SO.k==='t'?texts[SO.i]:clips[cur])||null:null}
const gs=o=>SO.k==='v'?(o.zoom||100):(o.z||.07),ss=(o,v2)=>{if(SO.k==='v')o.zoom=Math.max(20,Math.min(500,v2));else o.z=Math.max(.02,Math.min(.6,v2))},ga=o=>SO.k==='v'?(o.ang||0):(o.a||0),sa=(o,v2)=>{if(SO.k==='v')o.ang=v2;else o.a=v2};
function cpt(e){const r=cv.getBoundingClientRect(),k=Math.min(r.width/cv.width,r.height/cv.height);return[(e.clientX-r.left-(r.width-cv.width*k)/2)/k,(e.clientY-r.top-(r.height-cv.height*k)/2)/k,k]}
function hit(px,py){const inb=b=>{if(!b)return false;const dx=px-b.x,dy=py-b.y,c=Math.cos(-b.a),s=Math.sin(-b.a),lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<=b.w/2&&Math.abs(ly)<=b.h/2};
  for(let i=texts.length-1;i>=0;i--)if(inb(TB[i]))return{k:'t',i};return inb(VB)?{k:'v'}:null}
const dist=()=>{const a=[...P.values()];return a.length<2?1:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1},ang2=()=>{const a=[...P.values()];return a.length<2?0:Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0])};
function gstart(){const o=obj();if(!o)return;if(o.kf&&o.kf.length){const q=KF(o,kk(),ktOf(o,kk()));KP[kk()].forEach(p=>o[p]=q[p])}GD.s0=gs(o);GD.r0=ga(o);GD.d0=dist();GD.a0=ang2();GD.rx=SO.k==='v'?(o.px||0)+.5:(o.x??.5);GD.ry=SO.k==='v'?(o.py||0)+.5:o.y}
cv.addEventListener('pointerdown',e=>{if(cropOn)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,[e.clientX,e.clientY]);
  const inSel=(cx_,cy_)=>{const[x,y]=cpt({clientX:cx_,clientY:cy_}),h=hit(x,y),s=SO||(CSEL?{k:'v'}:null);return !!h&&!!s&&h.k===s.k&&(h.k==='v'||h.i===s.i)};
  if(P.size===1){GD={ok:false,pre:SO?{...SO}:(CSEL?{k:'v'}:null)};const was=inSel(e.clientX,e.clientY),[x,y]=cpt(e),h=hit(x,y);TAP={x:e.clientX,y:e.clientY,t:performance.now(),was,empty:!h};
    if(was){if(!SO){SO={k:'v'};if(sel!==cur)sel=cur}GD.ok=true}
    else if(h){SO=h;CSEL=h.k==='v';if(CSEL&&sel!==cur)sel=cur;renderTL();if(CSEL)panel()}}
  else if(P.size===2){const o=obj(),pr=GD.pre;GD.ok=!!o&&!!pr&&pr.k===SO.k&&(pr.k==='v'||pr.i===SO.i)&&[...P.values()].some(q=>inSel(q[0],q[1]))}
  if(GD.ok&&obj()){mark();gstart()}});
cv.addEventListener('pointermove',e=>{const o=obj(),old=P.get(e.pointerId);if(!o||!old||cropOn||!GD.ok)return;
  if(P.size===1){const k=cpt(e)[2];GD.rx+=(e.clientX-old[0])/k/cv.width;GD.ry+=(e.clientY-old[1])/k/cv.height;let X=GD.rx,Y=GD.ry;const th=Math.max(5,cv.width*.012);
    GD.gx=Math.abs(X-.5)*cv.width<th;GD.gy=Math.abs(Y-.5)*cv.height<th;if(GD.gx)X=.5;if(GD.gy)Y=.5;if(SO.k==='v'){o.px=X-.5;o.py=Y-.5}else{o.x=X;o.y=Y}}
  P.set(e.pointerId,[e.clientX,e.clientY]);
  if(P.size===2){ss(o,GD.s0*dist()/GD.d0);let A=GD.r0+(ang2()-GD.a0)*180/Math.PI;A=((A+180)%360+360)%360-180;GD.ga=false;for(const q of[-180,-90,0,90,180])if(Math.abs(A-q)<4){A=q;GD.ga=true}sa(o,A)}
  kfSync(o,kk());queueSave()});
const pe=e=>{if(TAP&&P.size===1&&(TAP.was||TAP.empty)&&Math.hypot(e.clientX-TAP.x,e.clientY-TAP.y)<8&&performance.now()-TAP.t<450){SO=null;CSEL=false;renderTL()}TAP=null;P.delete(e.pointerId);GD.gx=GD.gy=GD.ga=false;if(P.size)gstart()};
cv.addEventListener('pointerup',pe);cv.addEventListener('pointercancel',pe);
document.addEventListener('click',e=>{if(cropOn||$('#ed').hidden)return;const el=e.target;if(!el.closest('#ed')||el.closest('canvas,.clip,.txt,.hd,.ar,.empty,button,.chip,input,label,.rg,#panel,.thd'))return;if(SO||CSEL){SO=null;CSEL=false;renderTL()}});
cv.addEventListener('wheel',e=>{const o=obj();if(!o)return;e.preventDefault();mark();ss(o,gs(o)*(e.deltaY<0?1.08:.93));kfSync(o,kk());queueSave()},{passive:false});
cv.addEventListener('dblclick',()=>{const o=obj();if(!o)return;mark();if(SO.k==='v'){o.px=o.py=0;o.zoom=100;o.ang=0}else{o.x=.5;o.a=0}kfSync(o,kk());queueSave()});
if(window.ResizeObserver)new ResizeObserver(fitCanvas).observe($('.stage'));
$('#newp').onclick=()=>dlg('new');
$('#back').onclick=showHome;
loadList();

ui();renderTL();panel();loop();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
