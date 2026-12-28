// ───────── 자모로 말하기 ─────────
// 글자를 첫소리·가운뎃소리·끝소리로 나누고, 성대 소리를 입 모양 필터 세 개로 걸러 말소리를 만든다. 녹음은 쓰지 않는다
// v: f0 목소리 높이(Hz), fs 입 크기(클수록 작은 입), rate 한 글자 길이(초), vib 떨림 깊이(반음), vr 떨림 빠르기,
//    br 숨소리, tilt 밝기(Hz), gr 거친 소리, bub 물방울, nas 콧소리, sing 억양 폭, echo 메아리, vol 크기, bell 방울 소리
// 목소리 색깔: src 소리 재료(saw 사람, sin 휘파람, sq 피리, reed 카주), gl 글자마다 높이가 움직이는 모양(반음 [처음,가운데,끝]),
//    gate 글자 사이 끊기, scale 다섯 음에 맞춰 노래하듯, sub 한 옥타브 아래, dbl [비율,크기] 겹소리, ring 글자마다 울리는 방울, drive 찌그러짐,
//    trem [빠르기,깊이] 가르릉, hop 글자마다 번갈아 뛰는 높이, pre 말문 여는 소리 [시각,길이,높이1,높이2,크기,재료]
// 억양은 어절마다 낮게 시작해 올랐다가 내려오는 우리말 가락을 따른다. '꾸울렁', '드르렁', '뿌우', '뻐끔' 같은 소리말은 글자로 읽지 않고 그 소리를 흉내 낸다
const VOICE={
 rabbit:{f0:560,fs:1.55,rate:.064,vib:0,vr:6,br:.04,tilt:4200,sing:5,vol:.8,src:'saw',gl:[-3,1,3],gate:.3,hop:2.5,pre:[[0,.07,520,1050,.5,'sin'],[.1,.08,620,1320,.5,'sin']]},
 fish:{f0:430,fs:1.25,rate:.1,vib:.6,vr:8,br:0,tilt:1300,sing:4,bub:1.5,vol:1.05,src:'sin',gl:[-7,0,6],gate:.22,pre:[[0,.09,260,620,.6,'sin'],[.13,.07,340,820,.5,'sin'],[.24,.06,420,1000,.4,'sin']]},
 deer:{f0:228,fs:1.1,rate:.2,vib:.7,vr:3,br:.55,tilt:1000,sing:2.4,vol:1,src:'saw',gl:[2.5,.5,-2.5],pre:[[0,.5,300,150,.32,'sin']]},
 mint:{f0:370,fs:1.2,rate:.092,vib:.3,vr:6,br:.1,tilt:5200,sing:4,nas:1.6,vol:.72,src:'reed',gl:[-1.5,1,.5],drive:1.6,pre:[[0,.11,300,330,.4,'reed'],[.14,.2,330,440,.45,'reed']]},
 boat:{f0:104,fs:.84,rate:.15,vib:.2,vr:4,br:.04,tilt:2600,sing:3.4,vol:1.05,src:'sq',scale:1,dbl:[1.5,.45],gl:[-2,0,0],pre:[[0,.42,104,102,.5,'reed'],[0,.42,156,153,.35,'reed']]},
 cat:{f0:385,fs:1.36,rate:.082,vib:0,vr:4,br:.3,tilt:750,sing:1,vol:.7,src:'saw',gl:[0,2.6,-1.5],trem:[25,.62],pre:[[0,.22,420,560,.22,'sin'],[.2,.16,560,360,.2,'sin']]},
 jelly:{f0:78,fs:.76,rate:.17,vib:3.4,vr:6.4,br:.02,tilt:2200,sing:2,vol:1.2,src:'saw',sub:.35,dbl:[1.013,.7],gl:[5,-1,0],pre:[[0,.16,70,190,.7,'sq'],[.16,.2,190,80,.6,'sq']]},
 fairy:{f0:660,fs:1.6,rate:.108,vib:.7,vr:6.5,br:.1,tilt:2600,sing:6,vol:.62,src:'sin',scale:1,ring:1,echo:.26,gl:[0,0,0],pre:[[0,.3,1320,1320,.3,'sin'],[.08,.3,1760,1760,.26,'sin'],[.16,.34,2217,2217,.22,'sin']]},
 tiger:{f0:236,fs:1.12,rate:.068,vib:0,vr:6,br:.12,tilt:5000,sing:6,gr:.6,vol:.9,src:'saw',sub:.6,drive:3.2,gl:[4,0,-2],gate:.12,pre:[[0,.26,110,210,.6,'gr']]},
 fos_fish:{f0:138,fs:.98,rate:.21,vib:.8,vr:2.6,br:.18,tilt:1100,sing:1.6,bub:.5,echo:.46,vol:1.1},
 fos_dino:{f0:58,fs:.7,rate:.3,vib:.5,vr:2.1,br:.1,tilt:1500,sing:1.4,gr:.3,echo:.38,vol:1.35},
 fos_ammo:{f0:176,fs:1.05,rate:.19,vib:1.2,vr:3.2,br:.14,tilt:1300,sing:2,bub:.8,echo:.5,vol:1.05},
 fos_mammoth:{f0:47,fs:.66,rate:.32,vib:.4,vr:1.8,br:.16,tilt:1200,sing:1.2,gr:.4,echo:.42,vol:1.4},
};
const mkVoice=()=>{
  // 모음의 입 모양 [첫째, 둘째, 셋째 울림]. 겹모음은 두 모양 사이를 미끄러진다
  const A=[850,1400,2850],EO=[640,1080,2750],O=[450,820,2700],U=[370,880,2600],EU=[410,1480,2650],I=[310,2500,3250],E=[560,2050,2850];
  const VW=[[A],[E],[I,A],[I,E],[EO],[E],[I,EO],[I,E],[O],[U,A],[U,E],[U,E],[I,O],[U],[U,EO],[U,E],[U,I],[I,U],[EU],[EU,I],[I]];
  // 첫소리: k 갈래(s 터짐, n 콧소리, l 흐름, f 스침, a 터져 스침, h 숨), loc 혀 자리, nf 잡음 높이, asp 숨 길이, w 길이
  const C=[{k:'s',loc:1900,nf:1700,asp:.1},{k:'s',loc:1900,nf:1900,asp:0,t:1},{k:'n',loc:1700},{k:'s',loc:1800,nf:3600,asp:.08},{k:'s',loc:1800,nf:3900,asp:0,t:1},{k:'l',loc:1500},{k:'n',loc:950},{k:'s',loc:900,nf:900,asp:.08},{k:'s',loc:900,nf:1000,asp:0,t:1},{k:'f',loc:1800,nf:5200,w:.42},{k:'f',loc:1800,nf:5900,w:.5,t:1},null,{k:'a',loc:2000,nf:4100,asp:.12},{k:'a',loc:2000,nf:4500,asp:.05,t:1},{k:'a',loc:2000,nf:4300,asp:.3},{k:'s',loc:1900,nf:2000,asp:.34},{k:'s',loc:1800,nf:4000,asp:.34},{k:'s',loc:900,nf:1100,asp:.34},{k:'h',loc:1500}];
  const CODA=i=>i===0?0:[4,5,6].includes(i)?'n':[16,10].includes(i)?'m':i===21?'g':[8,9,11,12,13,14,15].includes(i)?'l':'t';
  const LINK={1:0,2:1,4:2,7:3,8:5,16:6,17:7,19:9,20:10,22:12,23:14,24:15,25:16,26:17,27:-1}; // 받침이 다음 ㅇ으로 넘어간다: 눈을 → 누늘
  const NUM='영일이삼사오육칠팔구';
  // ~ 는 앞 글자를 길게 끄는 표시다. 여러 개면 더 길어진다
  function parse(text){const u=[];[...text].forEach((ch,i)=>{let c=ch;if('~～〜'.includes(ch)){for(let k=u.length-1;k>=0;k--)if(u[k].v!==undefined){u[k].ext=Math.min(3,(u[k].ext||0)+1);break;}else if(!u[k].hold)break;u.push({i,p:0,hold:u.length&&u[u.length-1].hold?u[u.length-1].hold+1:1});return;}if(/[0-9]/.test(c))c=NUM[+c];if(/[a-zA-Z]/.test(c))c='즈';const n=c.charCodeAt(0)-0xAC00;if(n>=0&&n<11172)u.push({i,on:n/588|0,v:(n%588)/28|0,co:n%28,z:/[a-zA-Z]/.test(ch)});else u.push({i,p:ch==='…'?.42:'.。'.includes(ch)?.24:'!?'.includes(ch)?.22:','.includes(ch)?.16:/\s/.test(ch)?.045:.02,m:ch});});
    for(let k=0;k<u.length-1;k++){const a=u[k],b=u[k+1];if(a.v!==undefined&&b.v!==undefined&&b.on===11&&LINK[a.co]!==undefined){if(LINK[a.co]>=0)b.on=LINK[a.co];a.co=0;}}return u;}
  // 소리말: 1 꿀렁임, 2 코골이, 3 나팔, 4 물방울, 5 재채기, 6 숨소리, 7 폴짝, 8 웃음, 9 외침, 10 방울
  const FX=[[/꾸+우*울+렁|꿀렁|물렁물렁/g,1],[/드르렁|쿨쿨|쿠우|음냐/g,2],[/뿌우*/g,3],[/뻐끔|뾰룩/g,4],[/에취/g,5],[/새근새근|하암|후우/g,6],[/깡충|통통|폴짝/g,7],[/(?:하하|히히|헤헤|호호|크크)+/g,8],[/어흥|우와아*|와아+/g,9],[/딩동댕|톡톡|토독|톡(?=[,!.])/g,10]];
  function render(text,v,sr=22050){const fxc=new Array(text.length).fill(0),fxj=new Array(text.length).fill(0);for(const [re,c] of FX){re.lastIndex=0;let m;while((m=re.exec(text))){let j=0;for(let i=m.index;i<m.index+m[0].length;i++){fxc[i]=c;fxj[i]=j++;}if(!m[0].length)re.lastIndex++;}}
    const U=parse(text),F=[],marks=[],SY=[],P0=v.pre&&v.hi!==0?Math.max(...v.pre.map(q=>q[0]+q[1]))+.05:0;let t=P0;const R=Math.random,PEN=[0,2,4,7,9],snap=p=>{const o=Math.floor(p/12),q=p-o*12;let b=0;for(const n of[...PEN,12])if(Math.abs(n-q)<Math.abs(b-q))b=n;return o*12+b;};
    // 문장마다 억양: 처음이 높고 끝이 내려오고, 물음은 끝이 올라간다
    const seg=[];{let a=0;U.forEach((x,k)=>{if(x.p!==undefined&&x.p>.1||k===U.length-1){seg.push([a,k,x.m]);a=k+1;}});}
    const pit=new Array(U.length).fill(0),amp=new Array(U.length).fill(1),dm=new Array(U.length).fill(1);for(const [a,b,m] of seg){const S=[];for(let k=a;k<=b;k++)if(U[k].v!==undefined)S.push(k);
      // 어절(띄어 쓴 덩어리)마다: 첫 글자는 낮게, 둘째 글자에서 오르고, 차츰 내려와 끝 글자에서 다시 살짝 든다. 문장의 마지막 어절은 끝을 내린다
      const W=[];S.forEach((k,j)=>{if(j&&S[j-1]===k-1)W[W.length-1].push(k);else W.push([k]);});const ap={};W.forEach((w,wi)=>{const lw=wi===W.length-1,n=w.length;w.forEach((k,i)=>{ap[k]=n===1?(lw?-.2:.2):i===0?-.32:i===1?(n===2&&lw?-.1:.5):i===n-1?(lw?-.5:.28):.5-.6*(i-1)/(n-2);dm[k]=(i===n-1&&!lw?1.14:i===0&&n>2?.94:1)*(U[k].co?1.06:1)*(.96+R()*.08);});});
      S.forEach((k,j)=>{const q=S.length>1?j/(S.length-1):1;let p=(.5-q)*v.sing*.6+ap[k]*v.sing*.75+(R()-.5)*v.sing*.16;if(m==='?'&&j>=S.length-2)p+=v.sing*(j===S.length-1?1.15:.5);if(m==='!'){p+=v.sing*.28;amp[k]=1.16;}if(m==='…'&&j>=S.length-2){p-=v.sing*.5;amp[k]=.8;}if(v.hop)p+=(j%2?-.5:.5)*v.hop;pit[k]=v.scale?snap(p):p;});}
    // 시간표: [시각, 울림1, 울림2, 울림3, 목소리, 숨(입 모양을 거침), 잡음, 잡음 높이, 음높이]
    const key=(t,f,av,ah,an,nf,p)=>F.push([t,f[0],f[1],f[2],av,ah,an,nf,p]),mid=(a,b,k)=>a.map((q,i)=>q+(b[i]-q)*k);let lastF=A,lastP=0;
    let h0=0,h1=0;U.forEach((x,k)=>{if(x.hold){marks.push([x.i,Math.max(h0+(h1-h0)*Math.min(.9,.2+.25*x.hold),marks.length?marks[marks.length-1][1]:0)]);return;}marks.push([x.i,t]);if(x.p!==undefined){key(t+.012,lastF,0,0,0,3000,lastP);t+=x.p*(.6+v.rate*4);key(t,lastF,0,0,0,3000,lastP);return;}
      const c=C[x.on],S=VW[x.v],a=S[0],b=S[S.length-1],p0=pit[k],nx=U.slice(k+1).find(q=>!q.hold),ex=x.ext||0,L=nx===undefined||nx.p>.1?1.45:1,Dc=v.rate*L*(x.z?1.6:1)*dm[k],D=Dc+ex*Math.max(1.9*Dc,.36),dp=ex?v.sing*(nx?.m==='?'?.9:nx?.m==='!'?-.08:-.62):0,G=amp[k],co=CODA(x.co);let s=t,p=p0;h0=t;
      if(c){const w=Dc*(c.w||(c.k==='n'?.32:c.k==='l'?.2:.26)),lf=[c.k==='n'||c.k==='l'?290:260,c.loc,2700];
        if(c.k==='n'){key(s,lf,.34*G,0,0,3000,p);key(s+w*.8,lf,.42*G,0,0,3000,p);s+=w;}
        else if(c.k==='l'){key(s,mid(lastF,lf,.6),.6*G,0,0,3000,p);key(s+w*.5,lf,.2*G,0,.02,3000,p);s+=w;}
        else if(c.k==='h'){key(s,a,0,.5*G,0,3000,p);key(s+w*.7,a,.15*G,.55*G,0,3000,p);s+=w;}
        else{const h=c.k==='f'?0:w*(c.t?.55:.4);if(h){key(s+.004,lf,0,0,0,c.nf,p);key(s+h,lf,0,0,0,c.nf,p);}
          const n0=s+h,n1=c.k==='f'?s+w*.9:c.k==='a'?n0+w*.5:n0+.007;key(n0+.003,lf,0,0,(c.k==='s'?.85:c.k==='a'?.5:.36)*G,c.nf,p);key(n1,lf,0,0,(c.k==='s'?.5:.4)*G,c.nf,p);const as=Dc*c.asp||0;if(as){key(n1+.004,mid(lf,a,.4),.05,.45*G,.05,c.nf,p);key(n1+as,a,.3*G,.4*G,0,c.nf,p);}s=Math.max(n1+as,s+w*.6);}
        }else key(s+.01,mid(lastF,a,.5),.72*G,0,0,3000,(lastP+p)/2);
      const e=t+D,cl=co?(co==='t'?.26*Dc:co==='l'||!ex?.34*Dc:.5*D):0,ve=Math.max(s+.03,e-cl);
      key(s+Dc*.1,a,G,0,0,3000,p);if(S.length>1){key(s+(ve-s)*.28,a,G,0,0,3000,p);key(s+(ve-s)*.6,b,G,0,0,3000,p);}key(ve-.004,b,(ex&&nx?.m!=='!'?.74:.92)*G,0,0,3000,p-.2+dp*(cl&&ex?.55:1));if(ex)p+=dp;
      if(co==='t'){key(ve+.012,b,0,0,0,3000,p);key(Math.max(e,ve+.02),b,0,0,0,3000,p);}
      else if(co==='l'){key(ve+cl*.4,[380,1350,2400],.6*G,0,0,3000,p-.3);key(Math.max(e,ve+.02),[380,1350,2400],.5*G,0,0,3000,p-.4);}
      else if(co){const nf=[280,co==='m'?950:co==='g'?1850:1650,2500];key(ve+cl*.35,nf,.42*G,0,0,3000,p-.3);key(Math.max(e,ve+.02),nf,.34*G,0,0,3000,p-.4);}
      else key(Math.max(e,ve+.01),b,.7*G,0,0,3000,p-.35);
      SY.push([t,Math.max(e,ve+.02),s,0,ex,fxc[x.i]||0,fxj[x.i]||0]);t=Math.max(e,ve+.02);h1=t;lastF=b;lastP=p;});
    key(t+.05,lastF,0,0,0,3000,lastP-.5);F.sort((a,b)=>a[0]-b[0]);const end=t+.06,tail=v.echo?.95:.05,N=Math.ceil((end+tail)*sr),y=new Float32Array(N);
    // 울림 필터: 두 점짜리 공명기
    const Z=()=>({a:0,b:0,g:0,y1:0,y2:0}),set=(z,f,bw)=>{f=Math.min(f,sr*.45);const r=Math.exp(-Math.PI*bw/sr);z.b=-r*r;z.a=2*r*Math.cos(6.28318*f/sr);z.g=1-r;},run=(z,x)=>{const o=z.g*x+z.a*z.y1+z.b*z.y2;z.y2=z.y1;z.y1=o;return o;};
    const z1=Z(),z2=Z(),z3=Z(),z4=Z(),zn=Z(),zm=Z();let ph=0,lp=0,lp2=0,k=0,cu=new Array(9).fill(0),hp=0,hx=0,jit=0,bp=0,bt=0,bf=0,pk=1e-6;let vb=v.vib,sy=0,cg=0,ga=1,ph2=0,ph3=0,rg=[0,0,0],rp=[0,0,0],rf=0,xb=0,xa=1,xt=0;const saw=(p,d)=>{let q=2*p-1;if(p<d){const z=p/d;q-=z+z-z*z-1;}else if(p>1-d){const z=(p-1)/d;q-=z*z+z+z+1;}return q;},wave=(p,d)=>v.src==='sin'?Math.sin(p*6.28318)*.8+Math.sin(p*12.566)*.32+Math.sin(p*18.85)*.14:v.src==='sq'||v.src==='reed'?(saw(p,d)-saw((p+(v.src==='sq'?.42:.14))%1,d))*(v.src==='sq'?.7:1.1):saw(p,d);const M=Math.floor(end*sr),TL=1-Math.exp(-6.283*v.tilt/sr);
    for(let n=0;n<M;n++){const T=n/sr;if(n%32===0){while(k<F.length-2&&F[k+1][0]<=T)k++;const a=F[k],b=F[k+1],q=T<a[0]?0:Math.min(1,(T-a[0])/Math.max(1e-4,b[0]-a[0]));for(let i=1;i<9;i++)cu[i]=a[i]+(b[i]-a[i])*q;jit+=(R()-.5)*.16-jit*.1;
        while(sy<SY.length&&SY[sy][1]<=T){sy++;}const S=SY[sy];cg=0;ga=1;vb=v.vib;if(S&&T>=S[0]){const u=(T-S[0])/(S[1]-S[0]),g=v.gl;if(g)cg=u<.5?g[0]+(g[1]-g[0])*u*2:g[1]+(g[2]-g[1])*(u*2-1);if(S[4])vb=v.vib*(1+1.3*u)+.45*u;if(v.gate&&!S[4]&&u>1-v.gate)ga=Math.max(0,1-(u-1+v.gate)/v.gate*2.2);if(v.ring&&!S[3]&&T>=S[2]){S[3]=1;rf=v.f0*Math.pow(2,cu[8]/12)*2;rg=[.2*v.ring,.11*v.ring,.06*v.ring];}
          xb=0;xa=1;xt=0;const c=S[5],j=S[6];if(c===1)cg+=-4*(1-u)+Math.sin(T*34.5)*2.4;else if(c===2){cg-=3;xt=.7;xb=.5;xa=.6+.6*Math.sin(u*3.1416);}else if(c===3){cg+=6+u;vb=0;xa=1.15;ga=1;}else if(c===4){cg+=-6+12*u;if(u>.6)ga=Math.max(0,1-(u-.6)*5);}
          else if(c===5){if(j===0){cg+=5*u;xb=.4;}else{cg+=6-10*u;xb=1.3;xa=1.25;}}else if(c===6){xa=.35;xb=.9;cg-=2*u;}else if(c===7)cg+=8*Math.sin(u*3.1416);else if(c===8){cg+=3-1.5*j;xb=.3;if(u>.5)ga=Math.max(0,1-(u-.5)*5);}else if(c===9){cg+=2-3*u;xt=.4;xa=1.2;}
          else if(c===10){cg+=[7,3,10,5][j%4];if(S[3]<2&&T>=S[2]){S[3]=2;rf=v.f0*Math.pow(2,(cu[8]+cg)/12)*2;rg=[.22,.12,.06];}}}else{xb=0;xa=1;xt=0;}const wob=v.vib>1?1+Math.sin(T*v.vr*6.283)*.13:1,f0=v.f0*Math.pow(2,(cu[8]+cg+Math.sin(T*v.vr*6.283)*vb+jit)/12)*(v.bub?1+.05*v.bub*Math.max(0,Math.sin(T*70)):1);cu[0]=f0;const s=v.fs*wob;set(z1,Math.max(cu[1]*s,f0*1.02),90+f0*.18);set(z2,cu[2]*s,120+f0*.12);set(z3,cu[3]*s,190);set(z4,3900*s,320);set(zn,cu[7],cu[7]*.32);if(v.nas)set(zm,1050*s,150);}
      const dt=cu[0]/sr;ph+=dt;if(ph>=1)ph-=1;let sw=wave(ph,dt);if(v.sub){ph2=(ph2+dt/2)%1;sw+=saw(ph2,dt/2)*v.sub;}if(v.dbl){const d=dt*v.dbl[0];ph3=(ph3+d)%1;sw+=wave(ph3,d)*v.dbl[1];}lp+=TL*(sw-lp);lp2+=.75*(lp-lp2);
      if(T<P0)cu[4]=cu[5]=cu[6]=0;const w=R()*2-1;let g=cu[4]*ga*xa;if(xt)g*=1-xt*(.5+.5*Math.sin(T*150.8));if(v.trem)g*=1-v.trem[1]*(.5+.5*Math.sin(T*v.trem[0]*6.283));if(v.gr)g*=1-v.gr*(.5+.5*Math.sin(T*(v.f0<90?21:37)*6.283+Math.sin(T*9)));if(v.bub)g*=1-.42*v.bub*(.5+.5*Math.sin(T*13*6.283));
      const src=lp2*g*3.2+w*(cu[5]*.9+g*(v.br+xb)*.55);let o=run(z1,src)*1.25-run(z2,src)*.95+run(z3,src)*.6-run(z4,src)*.28;if(v.nas)o=o*.78+run(zm,src)*.7;o+=run(zn,w*cu[6])*1.5;
      if(v.ring||rg[0]>1e-4){for(let i=0;i<3;i++){rg[i]*=[.99972,.9996,.9994][i];rp[i]+=rf*[1,2.76,5.4][i]/sr;if(rf*[1,2.76,5.4][i]<sr*.45)o+=Math.sin(rp[i]*6.283)*rg[i];}}
      if(v.bell)o+=Math.sin(ph*6.283)*.05*g+Math.sin(T*cu[0]*4*6.283)*.018*g;
      if(v.bub){if(bt<=0&&cu[4]>.3&&R()<.0009*v.bub){bt=.05;bf=420+R()*500;bp=0;}if(bt>0){bt-=1/sr;bf*=1.00055;bp+=bf/sr;o+=Math.sin(bp*6.283)*.09*(bt/.05)*v.bub;}}
      hp=.985*(hp+o-hx);hx=o;y[n]=hp;}
    // 크기를 맞추고, 끝을 부드럽게 누른다
    let sm=0,ct=0;for(let n=0;n<M;n++){const a=y[n]*y[n];if(a>1e-6){sm+=a;ct++;}}const gn=.17/Math.sqrt(sm/Math.max(1,ct)+1e-9),dr=v.drive||1,dn=dr>1?1/Math.pow(dr,.72):1;for(let n=0;n<M;n++){y[n]=Math.tanh(y[n]*gn*1.15*dr)*dn*.82*v.vol;}
    if(P0)for(const [a,d,f1,f2,am,ty] of v.pre){let p=0,q0=0;const n0=a*sr|0,nd=d*sr|0;for(let n=0;n<nd;n++){const u=n/nd,k=v.pk||1;p+=f1*k*Math.pow(f2/f1,u)/sr;const c=p%1;let q=ty==='sin'?Math.sin(p*6.283):ty==='sq'?Math.tanh(Math.sin(p*6.283)*3)*.6+Math.sin(p*12.566)*.3:Math.tanh((c<.2?1:-.25)*1.4)*.7;if(ty==='gr')q=(q+(R()*2-1)*.5)*(1-.7*(.5+.5*Math.sin(n/sr*31*6.283)));q0+=(q-q0)*(ty==='sin'?1:.34);y[n0+n]+=q0*am*.5*v.vol*Math.min(1,n/(sr*.008))*Math.min(1,(nd-n)/(sr*(ty==='sin'?d*.6:.05)));}}
    if(v.echo){const d=.17*sr|0,d2=.29*sr|0;for(let n=d;n<N;n++)y[n]+=y[n-d]*v.echo*.62+(n>d2?y[n-d2]*v.echo*.34:0);}
    for(let n=0;n<N;n++)pk=Math.max(pk,Math.abs(y[n]));if(pk>.95)for(let n=0;n<N;n++)y[n]*=.95/pk;
    return{y,sr,marks,dur:end};}
  return{render};};
const Voice=mkVoice();
// 말소리 계산은 뒤에서(워커) 한다. 워커를 못 쓰는 곳에서는 그 자리에서 계산한다
const Vox=(()=>{let wk=null,no=false,id=0,now=null;const wait={},heard={};
  const fall=()=>{no=true;wk=null;for(const i in wait){const w=wait[i];delete wait[i];w();}};
  function make(text,v,done){const here=()=>{const r=Voice.render(text,v);done(r);};if(!no&&!wk)try{wk=new Worker(URL.createObjectURL(new Blob(['const V=('+mkVoice+')();onmessage=e=>{const r=V.render(e.data.t,e.data.v);postMessage({i:e.data.i,r},[r.y.buffer]);}'],{type:'text/javascript'})));wk.onmessage=e=>{const w=wait[e.data.i];delete wait[e.data.i];w?.(e.data.r);};wk.onerror=e=>{e.preventDefault?.();fall();};}catch(e){no=true;}
    if(no||!wk)return here();const i=++id;let t=setTimeout(()=>{if(wait[i]){delete wait[i];here();}},500);wait[i]=r=>{clearTimeout(t);r?done(r):here();};wk.postMessage({i,t:text,v});}
  function stop(){const n=now;now=null;n?.stop();}
  // 말문 여는 소리는 한동안 말이 없던 친구가 다시 입을 열 때만 붙는다
  function say(k,text,{onchar,onend}){stop();const me=now={live:true,src:null,stop(){if(!me.live)return;me.live=false;Snd.quiet(false);if(me.src)try{me.g.gain.setTargetAtTime(0,Snd.ctx().currentTime,.015);me.src.stop(Snd.ctx().currentTime+.08);}catch(e){}onend();}};
    const t=performance.now(),hi=t-(heard[k]??-1e9)>20000?1:0;heard[k]=t;
    make(text,{...VOICE[k],hi},r=>{if(!me.live)return;const ac=Snd.ctx(),b=ac.createBuffer(1,r.y.length,r.sr);b.copyToChannel(r.y,0);const s=me.src=ac.createBufferSource(),g=me.g=ac.createGain();s.buffer=b;s.connect(g);g.connect(Snd.vox());Snd.quiet(true);const t0=ac.currentTime+.03;s.start(t0);let j=0;
      const tick=()=>{if(!me.live)return;const t=ac.currentTime-t0;while(j<r.marks.length&&r.marks[j][1]<=t)onchar(r.marks[j++][0]);if(t>=r.dur){me.live=false;if(now===me)now=null;heard[k]=performance.now();Snd.quiet(false);onend();return;}requestAnimationFrame(tick);};tick();});}
  return{say,stop,ready:()=>SAVE.vox&&Snd.ctx()?.state==='running'};})();
