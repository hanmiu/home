// ───────── 소리: 전부 실시간 합성 ─────────
// 오르골 자작곡 16마디(다장조). 친구를 도울 때마다 악기가 한 겹씩 늘어난다.
const Snd=(()=>{
  let ac=null,md,mf,vg,mg,sg,rev,mOn=true,sOn=true,nextT=0,step=0,layers=0,mood='root',full=false,noise,duck=1,danger=0;
  const f=n=>440*Math.pow(2,(n-69)/12);
  // ── 악보 ── 한 글자가 8분음표. 1~7은 음계의 음, a~f는 한 옥타브 위, x y z는 아래의 5 6 7, 점은 쉼
  const SONG={
   main:{t:'겨울방학',k:60,m:'major',bpm:84,c:'1 6 4 5 1 3 4 5 1 6 4 5 1 3 4 5',s:'3.5.a.75 3..27.6. 2.4.6.54 2..52... 3.5.a.bc 7.5.3... 4.3.1.y. z.2.1... 5..a7.5. 3.5.3.1. 6..a6.4. 5.2.5... c.b.a.5. 7..57.a. 6.4.3.1. 2.z.1...'},
   tree:{t:'겨울나무에 불이 켜지면',k:65,m:'major',bpm:118,c:'1 5 6 3 4 1 2 5 1 5 6 3 4 5 1 1',s:'5.5.a.5. b.a.7... c.c.b.a. 7.6.5... 6.6.a.6. 5.6.5.3. 4.4.6.4. 2...5... a.c.e.c. d.b.5.b. c.e.c.a. b.7.5... a.a.d.c. b.c.d.b. e.d.c.b. a.......'},
   rabbit:{t:'깡충깡충 달빛',k:60,m:'major',bpm:104,c:'1 1 4 1 1 6 4 5 6 5 4 4 1 4 5 1',s:'5.5.a.5. 3.5.3... 4.4.6.4. 3.2.1... 5.5.a.b. c.a.6... 6.a.7.6. 5.7.b... c.c.b.a. b...5... a.a.6.5. 6...4... 3.5.a.5. 4.6.a.6. 5.7.b.7. a.......'},
   fish:{t:'물결 위에서',k:62,m:'lydian',n:6,bpm:92,c:'1 5 2 1 6 1 2 5 6 2 6 1 2 1 5 1',s:'5.35.a b.75.. 6.46.a 5..... 3.6a.6 5.31.. 4.62.4 5..... a.bc.. b.a6.. a.63.. 3..... 4.6a.. 5.3a.. 2.45.7 a.....'},
   deer:{t:'봄을 꾸는 잠',k:57,m:'major',n:6,bpm:70,c:'1 1 4 1 1 6 5 5 4 1 6 5 1 4 5 1',s:'3.5.5. a.5.3. 4.6.6. 5..... 3.5.5. c.b.a. b.7.6. 5..... 6.a.a. 5.a.a. 6.5.3. 2..... 3.5.5. 6.a.b. d.b.7. a.....'},
   mint:{t:'뿌우 행진곡',k:58,m:'major',bpm:116,c:'1 1 2 5 1 4 5 1 4 1 4 1 2 4 5 1',s:'1.3.5.3. 5.5.3... 2.4.6.4. 5.4.2... 1.3.5.a. 6.a.6... 5.4.2.z. 1...5... a.a.7.6. 5.6.5... 6.6.5.4. 3.4.3... 2.3.4.6. 6.7.a... 5.4.2.z. 1...1...'},
   boat:{t:'땅속 뱃노래',k:62,m:'dorian',n:6,bpm:104,c:'1 3 4 7 1 3 4 1 1 7 4 5 1 3 7 1',s:'1.1345 5.43.. 4.4564 4.2z.. 1.1345 7.53.. 6.4342 1..... a.a765 b.74.. 6.6543 5..... a.a765 7.5345 4.32z. 1.....'},
   cat:{t:'조금 어두운 방',k:57,m:'minor',bpm:78,c:'1 5 1 3 4 1 5 1 3 7 6 3 3 4 5 1',s:'1...3.2. 2...x... 1...3.4. 5....... 6...4.6. 5...3... 2.3.2.z. 1....... 5.3.5.a. 7...4... 6.a.6.3. 5....... 3.4.5.7. 6...4... 5.4.2.z. 1.......'},
   jelly:{t:'꾸울렁 산',k:55,m:'mixo',bpm:94,c:'1 1 1 7 4 4 5 1 1 4 1 5 1 4 5 1',s:'1.3.5... 5.6.5... 1.3.5... 7.6.4... 4.6.a... 6.5.4... 5.4.2.2. 1....... 5.5.3.5. 6.6.4... 5.5.3.5. 5.3.2... 5.5.3.5. a.a.6... 5.4.2.3. 1.......'},
   fairy:{t:'우산 위의 빗방울',k:65,m:'major',bpm:88,c:'1 6 1 5 1 4 6 5 6 4 1 1 5 4 5 1',s:'3.5.6.5. 6...3... 3.5.6.5. 5...2... 1.2.3.5. 6...a... c.b.a.6. 5....... a.b.c... a.6.4... 5.6.a... 6.5.3... 2.3.5.2. 6...4... 5.3.2.5. 1.......'},
   tiger:{t:'펑펑 불꽃놀이',k:60,m:'major',bpm:126,c:'1 6 4 1 1 1 5 1 1 5 6 5 4 5 5 1',s:'5.a.a.b. c.b.a... 6.a.a.b. a...5... 5.a.a.b. c.d.e... d.c.b.7. a....... e.e.d.c. d...b... c.c.b.a. b...5... 6.a.c.a. b.c.d.b. 7.6.7.b. a.......'}};
  const MODE={major:[0,2,4,5,7,9,11],lydian:[0,2,4,6,7,9,11],dorian:[0,2,3,5,7,9,10],minor:[0,2,3,5,7,8,10],mixo:[0,2,4,5,7,9,10]};
  // ── 편곡 ── l1 앞 여덟 마디의 가락 악기, l2 뒤 여덟 마디, c 반주, b 베이스, d 북, sw 흔들림
  const STY={tree:{l1:'box',l2:'brass',c:'oom',b:'oom',d:'sleigh',p:.02,sw:.08},main:{l1:'box',l2:'box',c:'off',b:'root',d:'soft',p:.022,sw:.1},rabbit:{l1:'mar',l2:'box',c:'off',b:'hop',d:'brush',p:.012,sw:.3},fish:{l1:'flute',l2:'harp',c:'arp',b:'long',d:'none',p:.024,sw:0},deer:{l1:'box',l2:'flute',c:'waltz',b:'long',d:'none',p:.026,sw:0},mint:{l1:'reed',l2:'flute',c:'oom',b:'oom',d:'march',p:0,sw:0},boat:{l1:'reed',l2:'mar',c:'waltz',b:'oom',d:'soft',p:.012,sw:0},cat:{l1:'pizz',l2:'bell',c:'none',b:'long',d:'tick',p:.022,sw:0},jelly:{l1:'tuba',l2:'mar',c:'oom',b:'hop',d:'brush',p:0,sw:.36},fairy:{l1:'harp',l2:'bell',c:'drop',b:'long',d:'none',p:.022,sw:0},tiger:{l1:'brass',l2:'reed',c:'drive',b:'drive',d:'drive',p:.014,sw:0}};
  const parse=o=>o.P||(o.P={n:o.n||8,C:o.c.split(' ').map(Number),M:o.s.split(' ').map(b=>[...b].map(q=>q==='.'?null:'xyz'.includes(q)?'xyz'.indexOf(q)-3:'abcdef'.includes(q)?'abcdef'.indexOf(q)+7:+q-1))});
  let song={a:'main'},stage=2,cur={O:SONG.main,root:0,tr:0,e:.35,t:0};const fly={n:0,last:-9,next:0};const deg=(o,d)=>o.k+12*Math.floor(d/7)+MODE[o.m][((d%7)+7)%7];
  function init(){if(ac){ac.state==='suspended'&&ac.resume();return;}try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
    const master=ac.createDynamicsCompressor();master.threshold.value=-16;master.ratio.value=4;master.connect(ac.destination);
    mg=ac.createGain();mg.gain.value=mOn?.85:0;sg=ac.createGain();sg.gain.value=sOn?1.4:0;md=ac.createGain();mf=ac.createBiquadFilter();mf.type='lowpass';mf.frequency.value=15000;mf.Q.value=.3;mg.connect(mf);mf.connect(md);md.connect(master);sg.connect(master);vg=ac.createGain();vg.gain.value=.62;vg.connect(master);
    rev=ac.createConvolver();const n=ac.sampleRate*2.2|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}rev.buffer=b;const rg=ac.createGain();rg.gain.value=.34;rev.connect(rg);rg.connect(master);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    nextT=ac.currentTime+.2;setInterval(sched,60);}
  function env(g,t,a,p,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,p),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
  function tone(t,fr,type,a,p,d,out,wet=.5,bend){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(fr,t);if(bend)o.frequency.exponentialRampToValueAtTime(fr*bend,t+a+d);env(g,t,a,p,d);o.connect(g);g.connect(out);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(rev);}o.start(t);o.stop(t+a+d+.05);}
  function hiss(t,fr,q,p,a,d,out,type='bandpass',to){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();g.gain.value=0;s.buffer=noise;s.loop=true;b.type=type;b.frequency.setValueAtTime(fr,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+a+d);b.Q.value=q;env(g,t,a,p,d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.8);s.stop(t+a+d+.05);}
  // 악기들
  const box=(t,n,p)=>{tone(t,f(n),'sine',.002,p,1.3,mg,.8);tone(t,f(n)*3.01,'sine',.001,p*.22,.35,mg,.6);tone(t,f(n)*5.4,'sine',.001,p*.07,.12,mg,.3);};
  const pad=(t,n,p,d)=>{tone(t,f(n),'triangle',d*.4,p,d*.75,mg,.7);tone(t,f(n)*1.004,'sine',d*.4,p*.8,d*.75,mg,.7);};
  const pluck=(t,n,p)=>{tone(t,f(n),'triangle',.003,p,.32,mg,.25);};
  const bass=(t,n,p)=>{tone(t,f(n),'sine',.012,p,.75,mg,.05);tone(t,f(n)*2,'triangle',.005,p*.18,.22,mg,.05);};
  const bell=(t,n,p)=>{tone(t,f(n),'sine',.002,p,2.2,mg,1);tone(t,f(n)*2.76,'sine',.002,p*.35,1.1,mg,1);};
  const flute=(t,n,p,d)=>{tone(t,f(n),'sine',.07,p,d,mg,.7);hiss(t,f(n)*2,3,p*.12,.05,d*.6,mg);};
  const shaker=(t,p)=>hiss(t,7200,1.2,p,.004,.05,mg,'highpass');
  const mar=(t,n,p)=>{tone(t,f(n),'sine',.002,p*1.1,.36,mg,.35);tone(t,f(n)*3.93,'sine',.001,p*.25,.07,mg,.2);};
  const reed=(t,n,p,d)=>{tone(t,f(n),'triangle',.03,p*.75,d,mg,.4);tone(t,f(n)*2.004,'sine',.03,p*.2,d*.8,mg,.4);tone(t,f(n)*3,'sine',.03,p*.12,d*.6,mg,.3);};
  const brass=(t,n,p,d)=>{tone(t,f(n),'triangle',.02,p*.7,d,mg,.5);tone(t,f(n)*1.006,'sawtooth',.03,p*.07,d*.8,mg,.4);tone(t,f(n)*2,'sine',.015,p*.3,d*.7,mg,.5);};
  const tuba=(t,n,p,d)=>{tone(t,f(n-12),'triangle',.02,p*1.5,d*.8,mg,.2,.985);tone(t,f(n),'sine',.015,p*.55,d*.6,mg,.2);};
  const LEAD={box:(t,n,p)=>box(t,n+12,p),mar:(t,n,p)=>mar(t,n+12,p*1.05),flute:(t,n,p,d)=>flute(t,n+12,p*.62,d),harp:(t,n,p)=>{pluck(t,n+12,p*.55);box(t,n+12,p*.45);},reed:(t,n,p,d)=>reed(t,n+(n<64?12:0),p*.8,d),pizz:(t,n,p)=>{pluck(t,n+12,p*.95);tone(t,f(n+12)*2,'sine',.002,p*.18,.12,mg,.5);},bell:(t,n,p)=>bell(t,n+12,p*.42),tuba:(t,n,p,d)=>tuba(t,n,p,d),brass:(t,n,p,d)=>brass(t,n,p*.95,d)};
  const kick=(t,p)=>tone(t,92,'sine',.002,p,.13,mg,.04,.5),snare=(t,p)=>{hiss(t,1700,.8,p,.002,.09,mg);tone(t,190,'sine',.001,p*.6,.07,mg,.1);};
  function setSong(o){const same=JSON.stringify(o)===JSON.stringify(song);song=o;if(!same){step=0;if(ac)nextT=Math.max(nextT,ac.currentTime+.45);}}
  // 새 밤(v가 있을 때)은 한 곡의 가락을 다른 곡의 악기로 연주하고, 열여섯 마디마다 둘째 곡과 번갈아 나온다
  function sched(){if(!ac||ac.state!=='running')return;while(nextT<ac.currentTime+.25){
      const A=SONG[song.a]||SONG.main,Bs=song.b&&SONG[song.b],nA=A.n||8,nB=Bs?Bs.n||8:0,cyc=16*nA+(Bs?16*nB:0),sp=step%cyc,second=Bs&&sp>=16*nA,O=second?Bs:A,pr=parse(O),n=pr.n,s0=second?sp-16*nA:sp,bar=(s0/n|0)%16,q=s0%n,round=step/cyc|0;
      const S=STY[song.style||song.a]||STY.main,half=bar>7,tr=(song.tr||0)+(full&&!song.v?0:0),bpm=song.v?(O.bpm*2+(SONG[song.style]||O).bpm)/3:O.bpm*(full&&song.a==='main'?1.14:1),e=60/bpm/2,t=nextT+(q%2?e*S.sw:0);
      const root=pr.C[bar]-1;if(!cur.at||nextT<=ac.currentTime+.06||q===0)cur={O,root,tr,e,t:nextT,at:1};else cur.e=e;const ch=k=>deg(O,root+k)+tr,st=full?2:mood==='sky'?Math.min(stage,1):stage,vol=st===0?.82:1;
      if(mOn){
        let d=pr.M[bar][q];const sparse=st===0&&(round%2===1&&!half);
        if(d!==null&&!sparse){let L=1;while(q+L<n&&pr.M[bar][q+L]===null)L++;const N=deg(O,d)+tr,who=LEAD[(half!==(round%2===1&&!!song.v))?S.l2:S.l1];who(t,N,(q%2?.115:.14)*vol,e*Math.min(L,4)*.95);
          if(song.v&&round%2===1&&q%4===0&&L>1&&hashv(step+song.v)>.5)who(t+e*S.sw*0+e,deg(O,d+1)+tr,.05,e*.6);
          if(st===2&&(half||full))bell(t,N+12,.022);}
        if(S.p&&q===0)[0,2,4].forEach(k=>pad(t,ch(k)+(ch(k)<58?12:0),S.p,e*n));
        const lo=()=>{let b=ch(0);while(b>50)b-=12;while(b<38)b+=12;return b;},hi=(k)=>{let b=ch(k);while(b<60)b+=12;while(b>74)b-=12;return b;};
        const B={root:q===0||q===5&&n===8,long:q===0,hop:q===0||q===3||q===6,oom:q===0||q===n/2,drive:q%2===0}[S.b];
        if(B&&(st>0||q===0))bass(t,lo()+(S.b==='oom'&&q===n/2?-5+(lo()<43?12:0):S.b==='hop'&&q===6?7:0),S.b==='drive'?.15:.19);
        if(st>0){const c=S.c;
          if(c==='off'&&q%2===1)pluck(t,hi([2,4,0][(q>>1)%3]),.045);
          if(c==='arp')pluck(t,hi([0,2,4,2,4,2][q%6])+(q>2?12:0),.035);
          if(c==='waltz'&&(q===2||q===4))[2,4].forEach(k=>pluck(t,hi(k),.036));
          if(c==='oom'&&(n===8?q%4===2:q%3===2))[0,2,4].forEach(k=>pluck(t,hi(k),.036));
          if(c==='drop'&&hashv(step*3+7)>.45)box(t+hashv(step)*.05,hi([0,2,4][hashv(step+2)*3|0])+12,.026);
          if(c==='drive')pluck(t,hi([0,2,4,2][q%4]),.034);
          if(st===2){if(q===0&&bar%2===0)flute(t,hi(2)+12,.034,e*n*.7);if(c==='none'&&q%2===0)pluck(t,hi([0,2,4][(q>>1)%3]),.03);}}
        const dr=st>0?S.d:'none',k=st===2?1:.6;
        if(dr==='soft'&&(q===n/2||q===n-1))shaker(t,.035*k);if(dr==='tick'&&q%2===0)hiss(t,q%4?2600:3400,6,.022,.001,.03,mg);
        if(dr==='brush'){if(q%2===0)shaker(t,(q%4===2?.05:.022)*k);if(q===0)kick(t,.12*k);if(q===n/2)snare(t,.035*k);}
        if(dr==='march'){if(q%4===0)kick(t,.17*k);if(q%4===2)snare(t,.05*k);if(bar%4===3&&q>4)snare(t,.04*k);}
        if(dr==='sleigh'){hiss(t,7600,3,(q%2?.03:.052)*k,.002,.06,mg,'highpass');tone(t,f(q%2?103:108),'sine',.001,.008*k,.09,mg,.5);if(q%4===0)kick(t,.13*k);if(half&&q%4===2)snare(t,.035*k);}
        if(dr==='drive'){if(q%4===0)kick(t,.2*k);if(q%4===2)snare(t,.07*k);shaker(t,.024*k);if(bar%8===7&&q>3)snare(t,.05*k);}
      }
      step++;nextT+=e;}}
  const hashv=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
  const lim={};const ok=(k,ms)=>{const n=performance.now();if(lim[k]&&n-lim[k]<ms)return false;lim[k]=n;return ac&&sOn&&ac.state==='running';};
  const PEN=[60,62,64,67,69,72,74,76,79,81,84,86,88,91,93,96];
  const X={
    // 그리는 소리: 재료마다 다르다. 반짝이는 것들은 흐르는 곡의 화음에서 음을 고른다
    draw(m){const ms={4:95,22:110,23:150,19:120,31:130,27:220,30:170,26:190,25:200,11:170,17:150,18:120,24:120,6:95,8:100,2:85,14:120,29:150,13:60,35:130,38:140,40:105,44:130,45:200,46:170,39:200,48:150,36:110}[m]||75;if(!ok('draw',ms))return;const t=ac.currentTime,R=Math.random,p=a=>a*(.9+R()*.2),nt=k=>{let n=deg(cur.O,cur.root+k)+cur.tr+12;while(n>93)n-=12;return f(n);},pick=a=>a[R()*a.length|0],T=(a,b,c,d,e,r,g)=>tone(t+(r||0),a,b,.003,c,d,sg,e,g),H=(a,q,c,d,ty,to,at)=>hiss(t,a,q,c,at||.004,d,sg,ty,to);
      switch(m){
       case 1:H(p(430),1.2,.13,.07);T(p(92),'sine',.1,.07,.05);break;
       case 2:T(p(230),'triangle',.09,.05,.12);T(p(610),'triangle',.035,.03,.1);H(p(1900),3,.05,.025);break;
       case 3:H(p(4300),.8,.055,.05,'highpass');hiss(t+.03,p(3500),.9,.045,.004,.06,sg,'highpass');break;
       case 4:T(p(330),'sine',.12,.09,.2,0,1.9);if(R()<.5)T(p(520),'sine',.06,.06,.2,.05,1.7);H(p(700),2,.04,.07);break;
       case 5:H(p(1500),.7,.075,.035,'lowpass');hiss(t+.035,p(1900),.8,.05,.004,.045,sg,'lowpass');break;
       case 6:T(p(2100),'sine',.045,.07,.4);T(p(3150),'sine',.02,.05,.4);H(6200,2,.022,.03,'highpass');break;
       case 7:H(p(520),.8,.1,.11,'bandpass',900,.02);if(R()<.6)hiss(t+R()*.05,p(3600),4,.09,.001,.012,sg);break;
       case 8:T(p(205),'triangle',.15,.045,.12);T(p(415),'sine',.06,.03,.1);break;
       case 9:H(p(380),.9,.07,.1);hiss(t+R()*.06,p(2700),5,.09,.001,.014,sg);break;
       case 10:H(p(1150),2.4,.085,.05);hiss(t+.03,p(900),3,.05,.002,.03,sg);break;
       case 11:H(p(5200),.6,.032,.24,'highpass',7600,.05);break;
       case 13:for(let i=0;i<2;i++)T(p(880),'triangle',.045,.018,.12,i*.03);break;
       case 14:T(p(270),'sine',.055,.12,.2,0,1.55);H(p(3000),1.4,.035,.06);break;
       case 15:T(nt(pick([4,7,9])),'sine',.05,.25,.6);break;
       case 17:tone(t,nt(pick([4,7,8,9])),'sine',.06,.035,.34,sg,.9);H(p(6000),.6,.012,.12,'highpass');break;
       case 18:{const q=p(560);T(q,'triangle',.05,.16,.4);T(q*1.51,'sine',.035,.2,.4);T(q*2.74,'sine',.018,.12,.4);break;}
       case 19:T(nt(pick([7,9,11,14])),'sine',.055,.5,.9);T(nt(pick([7,9,11]))*2,'sine',.018,.3,.9,.06);break;
       case 20:T(p(190),'sine',.13,.1,.08,0,.6);H(p(520),1.5,.06,.06);break;
       case 21:H(p(980),1.1,.085,.07);T(p(125),'sine',.05,.05,.05);break;
       case 22:T(p(210),'sine',.11,.11,.15,0,1.5);H(p(1300),1,.055,.08);break;
       case 23:T(nt(pick([4,7,9])),'sine',.06,.7,.8);T(nt(4)*2.01,'sine',.014,.4,.8);break;
       case 24:{const q=p(470);T(q,'triangle',.075,.09,.25);T(q*2.31,'sine',.03,.06,.25);break;}
       case 25:H(p(800),.6,.045,.24,'bandpass',1500,.08);tone(t,nt(2),'sine',.08,.022,.4,sg,.8);break;
       case 26:T(p(58),'triangle',.16,.26,.3,0,.8);H(p(170),.8,.11,.24,'lowpass',90,.03);if(R()<.35)hiss(t+.08,4200,5,.07,.001,.03,sg);break;
       case 27:T(nt(9),'sine',.06,.55,.7);T(nt(9)*3,'sine',.012,.2,.6);break;
       case 28:H(p(6800),.8,.05,.07,'highpass');for(let i=0;i<2;i++)hiss(t+R()*.07,p(2400),5,.08,.001,.012,sg);break;
       case 29:T(p(150),'sine',.09,.13,.2,0,1.35);H(p(700),.8,.03,.09,'lowpass');break;
       case 30:T(nt(pick([0,2,4]))*.5,'sine',.1,.2,.45,0,1.5);break;
       case 31:T(nt(pick([9,11,14])),'sine',.045,.8,1);T(nt(pick([7,9]))*2,'sine',.016,.5,1,.07);H(7200,.7,.01,.12,'highpass');break;
       case 35:T(p(72),'sine',.15,.22,.1,0,.7);H(p(300),.8,.06,.15,'lowpass');if(R()<.4)T(p(190),'sine',.07,.08,.1,.06,1.6);break;
       case 36:T(p(900),'triangle',.05,.05,.3);T(p(1700),'sine',.02,.04,.3);break;
       case 37:H(p(5200),.9,.05,.035,'highpass');hiss(t+.03,p(6200),1,.035,.003,.04,sg,'highpass');break;
       case 38:T(nt(pick([4,7,9,11])),'sine',.05,.9,1);T(nt(pick([7,9]))*3,'sine',.012,.4,1,.05);break;
       case 39:H(p(600),.6,.05,.26,'bandpass',1100,.08);if(R()<.5)T(p(1250),'sine',.03,.05,.5,.08,1.6);break;
       case 40:T(nt([0,2,4,7,9,11,14][(X.rb=(X.rb||0)+1)%7]),'sine',.055,.7,1);break;
       case 41:T(p(520),'triangle',.075,.03,.1,0,.7);break;
       case 42:H(p(4200),1.2,.04,.07,'bandpass',2600);break;
       case 43:H(p(900),.7,.045,.1,'lowpass');break;
       case 44:T(p(3200),'sine',.025,.12,.7);T(p(4300),'sine',.012,.1,.7,.04);break;
       case 45:T(nt(pick([2,4,7])),'sine',.05,.5,.6);H(p(500),.8,.03,.1);break;
       case 46:T(nt(pick([0,2,4,7,9])),'sine',.07,1.1,.9);T(nt(0)*2.76,'sine',.02,.5,.9);break;
       case 47:T(p(420),'sine',.07,.08,.3,0,1.8);break;
       case 48:T(p(200),'sine',.1,.12,.2,0,2);break;
       case 49:H(p(3600),1.4,.035,.06,'bandpass',5000);break;
       default:H(p(3000),1.1,.05,.06);}},
    // 종: 높이 있는 종일수록 높은 소리. 다섯 음 가운데서 고르니 어떻게 쳐도 어울린다
    bell(i){const n=PEN[((i%14)+14)%14];if(!ok('bl'+n,110)||!ok('bl',28))return;const t=ac.currentTime;tone(t,f(n+12),'sine',.002,.13,1.5,sg,.9);tone(t,f(n+12)*2.76,'sine',.002,.035,.7,sg,.9);tone(t,f(n+12)*5.4,'sine',.001,.012,.25,sg,.6);},
    nope(){if(!ok('nope',200))return;const t=ac.currentTime;tone(t,250,'triangle',.004,.12,.12,sg,.25);tone(t+.13,188,'triangle',.004,.12,.2,sg,.25);},
    suck(){if(!ok('suck',240))return;tone(ac.currentTime,360+Math.random()*160,'sine',.01,.028,.13,sg,.3,1.8);},
    erase(h){if(ok('er',60))hiss(ac.currentTime,h?1500:900+Math.random()*350,1.4,.075,.006,.07,sg);},
    step(m){if(!ok('st',90))return;const t=ac.currentTime;if(m===snow||m===fairysnow||m===salt||m===sugar){hiss(t,3400,2.2,.05,.004,.05,sg);hiss(t+.035,2400,2.2,.035,.004,.05,sg);}else if(m===sand||KIND[m]===P)hiss(t,1700,.9,.035,.003,.06,sg);else if(m===crystal||m===ice||m===glass)tone(t,1500+Math.random()*600,'sine',.001,.025,.09,sg,.4);else hiss(t,420,1.2,.06,.003,.05,sg);},
    jump(){if(ok('j',80))tone(ac.currentTime,300,'triangle',.005,.09,.14,sg,.2,1.9);},
    land(v){if(ok('l',90))hiss(ac.currentTime,300,.8,Math.min(.16,.04*v),.003,.1,sg,'lowpass');},
    // 날갯짓: 지금 흐르는 곡의 음계와 화음에서 음을 골라, 박자에 맞춰 하프처럼 한 음씩 오른다
    flap(){if(!ok('f',70))return;const now=ac.currentTime,g=now-fly.last>.7;if(g){fly.n=0;fly.next=0;}fly.last=now;const e=cur.e,k=Math.ceil((now+.012-cur.t)/e),t=cur.t+k*e;if(t<fly.next-.01||t>now+e*1.05)return;fly.next=t+e*.9;
      const i=fly.n++,O=cur.O,P=O.m==='minor'||O.m==='dorian'?[0,2,3,4,6]:[0,1,2,4,5],q=i<9?i+(i%3===2?-1:0):6+Math.round(3*Math.sin((i-9)*.62)+(i%2));let d=P[q%5]+7*Math.floor(q/5);
      if(i%2===0)for(const o of[0,-1,1])if([0,2,4].includes((((d+o-cur.root)%7)+7)%7)){d+=o;break;}
      const at=z=>{let u=deg(O,z)+cur.tr+12;while(u>90)u-=12;return u;};let n=at(d);if(n===fly.p){const z=q+(i%2?1:-1);n=at(P[((z%5)+5)%5]+7*Math.floor(z/5));}fly.p=n;const v=i<10?.052:.036;tone(t,f(n),'sine',.004,v,1.1,sg,.9);tone(t,f(n)*2,'triangle',.003,v*.16,.4,sg,.7);tone(t+.012,f(n)*3.01,'sine',.002,v*.12,.22,sg,.6);if(i%4===3)tone(t+e*.5,f(n+12),'sine',.004,v*.4,.9,sg,1);hiss(t,900,.7,.011,.05,.13,sg,'bandpass',1900);},
    // 한참 날다 내려앉으면 으뜸음으로 살며시 끝맺는다
    alight(){if(!ac||fly.n<5||ac.currentTime-fly.last>1.6){fly.n=0;return;}fly.n=0;if(!ok('al',300))return;const t=ac.currentTime+.03;[4,2,0].forEach((k,i)=>tone(t+i*.09,f(deg(cur.O,cur.root+k)+cur.tr+12),'sine',.004,.04-i*.006,1.2,sg,.95));},
    boing(){if(ok('b',90)){tone(ac.currentTime,180,'sine',.004,.22,.32,sg,.3,2.6);tone(ac.currentTime+.04,240,'triangle',.004,.06,.25,sg,.3,2.2);}},
    tok(v=1){if(ok('tk',60)){const t=ac.currentTime;tone(t,310+v*60,'triangle',.001,.1+.16*v,.09,sg,.12,.55);tone(t,820,'sine',.001,.05+.06*v,.04,sg,.1,.7);hiss(t,900,.9,.05+.08*v,.001,.05,sg);}},
    pop(){if(ok('p',34)){const t=ac.currentTime;tone(t,520+Math.random()*500,'sine',.001,.12,.05,sg,.15,.5);hiss(t,2300,.8,.07,.001,.03,sg);}},
    sizzle(foamy){if(ok('sz',110))hiss(ac.currentTime,foamy?2600:4800,.8,.06,.03,.4,sg,foamy?'bandpass':'highpass');},
    boom(){if(ok('bm',60)){const t=ac.currentTime;tone(t,110,'sine',.002,.38,.4,sg,.4,.35);hiss(t,900,.5,.22,.002,.4,sg,'lowpass',120);for(let k=0;k<3;k++)tone(t+.05+k*.05,900+Math.random()*1500,'sine',.002,.035,.3,sg,.8,.8);}},
    chime(x){const n=PEN[((x/13|0)%16+16)%16];if(ok('ch'+n,120)&&ok('ch',22))tone(ac.currentTime,f(n+12),'sine',.001,.09,1.1,sg,.9),tone(ac.currentTime,f(n+12)*2.98,'sine',.001,.02,.3,sg,.8);},
    splash(v=1){if(ok('sp',130)){hiss(ac.currentTime,1300,.7,.1*v,.006,.22,sg,'bandpass',500);tone(ac.currentTime+.05,420,'sine',.004,.04,.1,sg,.4,1.7);}},
    // 눈이 몸에 붙는 소리: 음 없이 포슬포슬. 왕눈사람이 되면 그치고, 평소 몸집에서 왕눈사람이 되어 가는 동안(slow)은 길어서 드문드문 낸다
    snow(slow){if(!ok('sn',(slow?480:210)+Math.random()*(slow?160:90)))return;const t=ac.currentTime,R=Math.random;hiss(t,1100+R()*600,.7,.04,.01,.05,sg,'lowpass');hiss(t+.05,1600+R()*500,.8,.022,.008,.06,sg,'lowpass');},
    // 왕눈사람이 되는 순간: 눈이 푹 뭉치고, 낮은 두 음이 묵직하게 받쳐 준다
    grow(){if(!ok('gw',1500))return;const t=ac.currentTime;hiss(t,700,.7,.13,.03,.24,sg,'lowpass',260);tone(t+.04,120,'sine',.006,.2,.28,sg,.15,.7);[55,62].forEach((n,i)=>tone(t+.16+i*.13,f(n),'triangle',.01,.08,.5,sg,.5));},
    drip(){if(ok('dr',260))tone(ac.currentTime,900,'sine',.003,.045,.09,sg,.7,1.8);},
    talk(s=0){if(ok('tk',62)){const b=[330,520,240,200,390,430,170,610,560][s%9]||330;tone(ac.currentTime,b*(1+Math.random()*.35),s%2?'triangle':'sine',.006,.06,.07,sg,.15,1.15);}},
    ui(){if(ok('ui',40))tone(ac.currentTime,760,'triangle',.002,.05,.06,sg,.1,1.3);},
    paper(){if(ok('pp',120))hiss(ac.currentTime,2100,.6,.07,.03,.14,sg,'bandpass',4200);},
    pencil(){if(ok('pc',45))hiss(ac.currentTime,3800+Math.random()*900,2,.035,.006,.04,sg);},
    pick(){if(ok('pk',90)){const t=ac.currentTime;[72,79,84].forEach((n,i)=>tone(t+i*.05,f(n),'triangle',.003,.08,.18,sg,.4));}},
    note(){if(ok('nt',300)){const t=ac.currentTime;[76,79,83,88].forEach((n,i)=>tone(t+i*.075,f(n),'sine',.003,.09,.5,sg,.8));hiss(t+.32,500,.9,.18,.002,.09,sg,'lowpass');}},
    stamp(){if(ok('sm',80)){hiss(ac.currentTime,380,.8,.3,.002,.12,sg,'lowpass');tone(ac.currentTime,130,'sine',.002,.18,.1,sg,.1,.6);}},
    joy(){if(ok('jy',500)){const t=ac.currentTime;[60,64,67,72,76,79,84,88,91].forEach((n,i)=>tone(t+i*.07,f(n),'sine',.003,.11,.9,sg,.9));[72,76,79].forEach(n=>tone(t+.65,f(n),'triangle',.02,.07,1.6,sg,.9));}},
    star(){if(ok('sr',800)){const t=ac.currentTime;[84,88,91,96,100,103].forEach((n,i)=>tone(t+i*.12,f(n),'sine',.004,.09,1.8,sg,1));}},
    melt(){if(ok('ml',900)){const t=ac.currentTime;[72,71,67,64,60].forEach((n,i)=>tone(t+i*.22,f(n),'sine',.01,.1,.7,sg,.8));}},
  };
  // 바탕 소리: 땅 위의 바람, 용암의 웅웅거림, 흐르는 물, 타닥거리는 불. 눈사람 둘레를 보고 크기를 정한다
  let AMB=null;X.amb=(wind,lava,flow,fire)=>{if(!ac||ac.state!=='running')return;if(!AMB){const mk=(type,fr,q)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;b.type=type;b.frequency.value=fr;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(sg);s.start(0,Math.random());return{g,b};};AMB=[mk('bandpass',420,.6),mk('lowpass',95,.7),mk('bandpass',1500,.5),mk('highpass',5200,.4)];}
    const t=ac.currentTime;[wind*.04,lava*.11,flow*.05,fire*.016].forEach((v,i)=>AMB[i].g.gain.setTargetAtTime(v,t,.6));AMB[0].b.frequency.setTargetAtTime(340+Math.sin(t*.35)*140,t,.8);};
  // 곡이 눈사람이 있는 곳을 따라간다: 땅속 깊이 내려갈수록 포근하게 먹먹해지고, 물속에서는 물 너머에서 들리듯 멀어진다
  X.place=(deep,wet)=>{if(!ac||ac.state!=='running')return;mf.frequency.setTargetAtTime(wet?620:15000*Math.pow(.2,deep),ac.currentTime,wet?.12:.5);};
  // 세상이 내는 소리: 눈사람 곁에서 무언가 바뀔 때 난다. hiss 김, crack 깨짐, blub 용암 방울, ting 수정, creak 나무가 자람, pop 꽃이 핌, frost 서리, drip 빗방울
  X.ev=(k,a=1)=>{if(!ok('ev'+k,{hiss:260,crack:130,blub:900,ting:170,creak:420,pop:210,frost:240,drip:120}[k]||200))return;const t=ac.currentTime,R=Math.random,v=Math.min(1,a);
    if(k==='hiss')hiss(t,3200+R()*1800,.7,.035*v,.03,.34,sg,'bandpass',6800);
    else if(k==='crack'){for(let i=0;i<3;i++)hiss(t+i*.022+R()*.01,4200+R()*3000,2.2,.06*v,.001,.045,sg,'bandpass');tone(t,2300+R()*900,'triangle',.001,.03*v,.06,sg,.5);}
    else if(k==='blub'){tone(t,74+R()*30,'sine',.02,.09*v,.2,sg,.4,2.1);tone(t+.16,210+R()*60,'sine',.004,.035*v,.07,sg,.4,1.5);}
    else if(k==='ting'){const n=PEN[8+(R()*7|0)];tone(t,f(n+12),'sine',.002,.04*v,.9,sg,1);tone(t,f(n+12)*3.01,'sine',.001,.008*v,.3,sg,1);}
    else if(k==='creak'){tone(t,150+R()*50,'sawtooth',.03,.018*v,.22,sg,.4,1.35);hiss(t,900,3,.02*v,.02,.2,sg,'bandpass',1500);}
    else if(k==='pop')tone(t,f(PEN[5+(R()*6|0)]),'triangle',.002,.035*v,.16,sg,.8,1.02);
    else if(k==='frost'){for(let i=0;i<2;i++)tone(t+i*.05,3000+R()*2400,'sine',.001,.014*v,.09,sg,.9);}
    else if(k==='drip')tone(t,900+R()*700,'sine',.002,.02*v,.05,sg,.9,1.7);};
  return Object.assign(X,{init,setLayers(n){layers=n;},setSong,setStage(n){stage=n;},songs:SONG,songName(){return SONG[song.a].t;},setMood(m){mood=m;},setFull(v){full=v;},setDanger(v){danger=v;},
    music(v){mOn=v;if(ac)mg.gain.setTargetAtTime(v?.85:0,ac.currentTime,.1);},sfx(v){sOn=v;if(ac)sg.gain.setTargetAtTime(v?1.4:0,ac.currentTime,.05);},suspend(v){if(ac)v?ac.suspend():ac.resume();},vox:()=>vg,quiet(v){if(ac)md.gain.setTargetAtTime(v?.5:1,ac.currentTime,v?.08:.35);},beat:()=>cur.e,ctx:()=>ac});
})();
