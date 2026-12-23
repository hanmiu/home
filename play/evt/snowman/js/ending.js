// ───────── 마지막 장면: 눈사람의 방, 네 계절 (모두 도트로 그린다) ─────────
const SEASON=[
 {c:'봄이 왔어요. 땅 위의 눈은 다 녹았지만, {의} 방은 하얗기만 해요.',sk:['#8fc3e8','#f6dfe6'],m:'spring',p:['#ffc2da','#ffdeea','#ff9fc4']},
 {c:'여름이에요. 땅 위는 쨍쨍 덥지만, 땅속 방은 시원해요. 친구들이 매일 놀러 와요.',sk:['#3f9be0','#bfe6f5'],m:'summer',p:null},
 {c:'가을이 되었어요. 친구들이 빨간 나뭇잎을 하나씩 가져다줘요.',sk:['#d98a5a','#f8dfb0'],m:'fall',p:['#d8642c','#e8a03a','#b8432a']},
 {c:'그리고 어느 날 밤, 첫눈이 내렸어요.',sk:['#0f1a3c','#3a4f8c'],m:'winter',p:['#ffffff','#e6edf9','#ffffff']},
 {c:'다녀왔습니다! {이} 돌아왔어요. 새로운 겨울방학이에요.',sk:['#0f1a3c','#3a4f8c'],m:'winter',p:['#ffffff','#e6edf9','#ffffff'],up:1},
];
const LAMP=['#ffd97a','#ffb0c8','#a8e6d0'];
// 땅속 단면: 게임과 같은 흙, 돌, 벽 무늬에 등불 빛을 칸마다 얹는다
function pixUnder(W,H,gy,rx,ry,ra,rb,lamps){const N=(x,y,s)=>{const X=x/s,Y=y/s,a=Math.floor(X),b=Math.floor(Y),u=X-a,v=Y-b,f=t=>t*t*(3-2*t);return(hash(a,b)*(1-f(u))+hash(a+1,b)*f(u))*(1-f(v))+(hash(a,b+1)*(1-f(u))+hash(a+1,b+1)*f(u))*f(v);};
  const hole=(x,y)=>{const u=(x-rx)/ra,v=(y-ry)/rb;return u*u+v*v+(N(x+90,y,8)-.5)*.17<1;},fl=x=>Math.round(ry+rb*.42+Math.sin(x*.07)*1.6),kind=(x,y)=>{if(hole(x,y))return y>=fl(x)?31:0;const e=!hole(x,y+5)&&!hole(x+4,y)&&!hole(x-4,y);if(!e&&y<ry&&hash(x>>1,2)>.35)return 6;return N(x,y+300,17)>.8?2:1;};
  const c=mkC(W,H,g=>{const im=g.createImageData(W,H),p=im.data;for(let y=gy-6;y<H;y++)for(let x=0;x<W;x++){if(y<gy+surfY(x))continue;const m=kind(x,y);let v;if(m===1){const r=hash((x+(y>>1)*7)>>3,y>>1);v=r>.86?7:r>.74?4:(hash(x>>1,y>>1)*7)|0;}else if(m===2){const r=hash(x>>2,y>>1);v=r>.93?7:r>.86?6:(hash(x>>1,y>>1)*6)|0;}else v=hash(x,y)*8|0;
      let q=m?hex2(COLS[m][v]):[75,50,34].map(k=>k*(.92+hash(x>>1,y>>1)*.13));if(!m&&(!hole(x-3,y)||!hole(x+3,y)||!hole(x,y-3)))q=q.map(k=>k*.7);if(m&&m!==31){if(kind(x,y+1)===0)q=q.map(k=>k*.78);}
      const dp=clamp((y-gy)/(H-gy),0,1),L=[.72-dp*.16,.67-dp*.14,.67-dp*.1],bx=(x>>2)*4+2,by=(y>>2)*4+2;for(const l of lamps){const d=Math.hypot(bx-l.x,by-l.y)/46,k=Math.max(0,1-d)*.42*(m&&m!==31&&m!==6?.55:1);L[0]+=k*1.1;L[1]+=k*.86;L[2]+=k*.5;}if(m===31||m===0){const k=clamp(1-Math.abs(by-fl(x))/26,0,1)*(m===31?.42:.3);L[0]+=k*.62;L[1]+=k*.72;L[2]+=k*1.5;}
      const i=(y*W+x)*4;for(let k=0;k<3;k++)p[i+k]=clamp(13+(q[k]-13)*Math.min(1.3,L[k]),0,255);p[i+3]=255;}g.putImageData(im,0,0);
    // 방 안의 물건: 눈 침대, 별 액자, 책꽂이, 고드름
    const R=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x|0,y|0,w,h);};for(let x=rx-ra+6|0;x<rx+ra-6;x++)if(hash(x>>1,2)>.62){let y=ry-rb-6|0;while(y<ry&&!hole(x,y))y++;const n=2+hash(x>>1,8)*6|0;for(let q=0;q<n-(x&1);q++)R(x,y+q,1,1,COLS[6][q<2?0:hash(x,q)*8|0]);}
    const fx=Math.round(rx+ra*.36),fy=Math.round(ry-rb*.3);R(fx-9,fy-9,18,17,'#5a3820');R(fx-8,fy-8,16,15,'#8a5a34');R(fx-7,fy-7,14,13,'#26335f');g.imageSmoothingEnabled=false;
    const sx=Math.round(rx-ra*.42),sy=Math.round(ry-rb*.12);R(sx-13,sy,26,2,'#8a5a34');R(sx-13,sy+2,26,1,'#4e3018');[['#d63e30',8],['#f0be32',7],['#2e8c50',9],['#2c5eaa',7],['#cd3e7a',8],['#6e48aa',6]].forEach(([q,h],i)=>{R(sx-11+i*3,sy-h,2,h,q);R(sx-11+i*3,sy-h+2,2,1,'#fff3d0');});R(sx+8,sy-3,4,3,'#d27a45');R(sx+9,sy-7,1,4,'#48964e');R(sx+8,sy-8,3,2,'#ff8ed0');});
  return{c,fl,fx:Math.round(rx+ra*.36),fy:Math.round(ry-rb*.3)};}
function ending(){paused=true;started=false;$('hud').hidden=true;$('say').hidden=true;Snd.setSong({a:'main'});Snd.setStage(2);Snd.setFull(true);Snd.setMood('sky');const E=$('end'),c=$('ec'),g=c.getContext('2d');E.hidden=false;let s=0,t0=performance.now(),run=true,ps=[],mix=1,tapAt=0,Z=null;$('credit').hidden=true;
  const man={mass:100,face:1,ground:true,run:0,blink:0,sqx:1,sqy:1,hotv:0,happy:1,g:1,...SAVE.wear},ln=t=>{$('cap').textContent=TT(t);$('cap').style.animation='none';$('cap').offsetWidth;$('cap').style.animation='';};
  const dress=()=>renderTree(999,null,SEASON[s].m==='winter'?treeC:treeG);SAVE.lit=true;dress();$('ch').textContent=TT('{의} 겨울방학');
  const go=()=>{if(performance.now()-tapAt<600)return;tapAt=performance.now();if(s<4){s++;mix=0;t0=performance.now();dress();ln(SEASON[s].c);Snd.paper();if(s===4){Snd.setSong({a:'tree'});Snd.joy();SAVE.ended=true;SAVE.at=9;if(!SAVE.parts.includes('star'))SAVE.parts.push('star');save();}}else if($('credit').hidden){$('credit').hidden=false;$('cap').hidden=true;Snd.star();}};
  $('cap').hidden=false;ln(SEASON[0].c);E.onclick=e=>{if(!e.target.closest('#credit'))go();};
  $('fin').onclick=()=>{run=false;E.hidden=true;Snd.setFull(false);renderTree();chooseFree();};
  const F=t=>{if(!run)return;requestAnimationFrame(F);const vw=innerWidth,vh=innerHeight,d=Math.min(2,devicePixelRatio||1);if(c.width!==(vw*d|0)||c.height!==(vh*d|0)){c.width=vw*d;c.height=vh*d;Z=null;}
    // 한 칸을 화면 픽셀의 정수배로 맞춘다. 눈사람은 게임에서처럼 반 칸이 한 점이다
    const tall=vh>vw;if(!Z){const U=Math.max(1,Math.floor(Math.min(vw*d/(tall?150:290),vh*d/(tall?290:228)))),W=Math.ceil(vw*d/U),H=Math.ceil(vh*d/U),gy=Math.round(tall?H*.565:H*.565),rx=W>>1,rb=Math.round(Math.min((H-gy)*.4,tall?52:42)),ry=Math.round(gy+7+(H-gy-7)*.5),ra=Math.round(Math.min(W*.46,150));
      const lamps=Array.from({length:9},(_,i)=>{const u=(i-4)/4.7;return{x:Math.round(rx+u*ra*.88),y:Math.round(ry-rb*Math.sqrt(Math.max(0,1-u*u*.8))*.92+9+(i%2)*3)};});Z={U,W,H,gy,rx,ry,ra,rb,lamps,un:pixUnder(W,H,gy,rx,ry,ra,rb,lamps),bk:{}};ps=[];}
    const{U,W,H,gy,rx,ra,rb,ry,lamps,un}=Z,e=(t-t0)/1000,T=t/1000;if(e>9&&(s<4||$('credit').hidden))go();mix=Math.min(1,mix+.016);const A=SEASON[Math.max(0,s-1)],B=SEASON[s],mk=q=>Math.floor(q*8)/8;
    g.setTransform(U,0,0,U,0,0);g.imageSmoothingEnabled=false;const bk=q=>Z.bk[q.m]||(Z.bk[q.m]=mkC(W,gy+10,b=>{b.drawImage(pixBack(W,gy,gy+10,...q.sk,q.m),0,0);if(q.m==='summer'){const x=Math.round(W*.8),y=Math.round(gy*.2);b.fillStyle='#fff3b0';for(let j=-9;j<=9;j++){const w=Math.round(Math.sqrt(90-j*j));b.fillRect(x-w,y+j,w*2+1,1);}}}));
    g.drawImage(bk(A),0,0);if(mk(mix)>0){g.globalAlpha=mk(mix);g.drawImage(bk(B),0,0);g.globalAlpha=1;}
    if(s>=3)for(let i=0;i<60;i++){g.fillStyle=`rgba(255,255,255,${(.4+.5*Math.abs(Math.sin(T+i)))*(s===3?mix:1)})`;g.fillRect(hash(i,1)*W|0,hash(i,2)*gy*.6|0,1,1);}
    g.drawImage(un.c,0,0);pixGround(g,W,gy,A.m);if(A.m!==B.m)pixGround(g,W,gy,B.m,mix);
    // 등불과 별 액자
    lamps.forEach((l,i)=>{const b=.6+.4*Math.sin(T*1.6+i);g.fillStyle='#3a2a20';let y=l.y-14;g.fillRect(l.x,y,1,12);g.fillStyle='#6a4a30';g.fillRect(l.x-1,l.y-3,3,1);g.fillStyle=LAMP[i%3];g.fillRect(l.x-2,l.y-1,5,4);g.fillRect(l.x-1,l.y-2,3,6);g.fillStyle='#fffdf0';g.fillRect(l.x-1,l.y-1,1,2);g.globalCompositeOperation='lighter';g.globalAlpha=.42*b;g.drawImage(warmC,l.x-12,l.y-12,25,25);g.globalAlpha=1;g.globalCompositeOperation='source-over';});
    g.drawImage(ornC('piece',Math.floor(T/2.2)%9),un.fx-7,un.fy-8,15,15);
    for(let i=0;i<22;i++){const x=rx-ra*.8+hash(i,31)*ra*1.6|0,y=ry-rb*.6+((hash(i,32)*rb+T*3)%(rb))|0;g.fillStyle=`rgba(232,238,255,${.35+.35*Math.sin(T*2+i)})`;g.fillRect(x,y,1,1);}
    const ty=x=>gy+surfY(x|0),tx=tall?Math.round(W*.36):Math.round(W*.17),up=B.up?clamp((e-1)/2.2,0,1):0;
    if(!B.up||!tall){g.drawImage(treeArt,tx-60,ty(tx)+3-130,120,130);}else{g.drawImage(treeArt,rx-60,ty(rx)+2-130,120,130);}
    g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;const gx=B.up&&tall?rx:tx;for(const [a,b,z,al] of glows()){const q=z*(.9+.2*Math.sin(T*2+a));g.globalAlpha=(s>=3?.8:.22)*(al||1);g.drawImage(warmC,gx+a-q/2,ty(gx)+3+b-q/2,q,q);}g.globalAlpha=1;g.globalCompositeOperation='source-over';
    // 친구들 (아이들 그림은 원본 그대로)
    const ks=Object.keys(PAL),fl=un.fl;ks.map((k,i)=>[k,i,tall&&i%2]).sort((a,b)=>a[2]-b[2]).forEach(([k,i,fr])=>{const im=IMG[k],h=PAL[k].h*(tall?.86:1),w=h*im.width/im.height,sd=i<4?-1:1,n=i<4?4-i:i-3;let x,y;
      if(B.up){x=rx+sd*(10+n*Math.min(24,(W/2-14)/5.2))+(tall?0:26);y=ty(x)+2+(fr?5:0);}else{x=rx+sd*(8+n*(ra*.86-8)/(i<4?4.2:5.2));y=fl(x)+2+(fr?9:0);}
      const q=palMove(k,T);g.save();g.translate(x,y-q.up*.8);g.rotate(q.rot);g.scale(-sd*nat(k)*(Math.abs(q.face)<.1?.1:q.face)*q.sx,q.sy);g.drawImage(im,-w/2,-h,w,h);g.restore();});
    const mx=B.up&&!tall?rx+Math.round(26*up):rx,a=fl(rx)+2,b=ty(mx)+2,my=B.up?a+(b-a)*(1-(1-up)**2)-Math.sin(up*3.14)*20:a;man.sqy=1;man.blink=T%4<.12?4:0;g.imageSmoothingEnabled=false;drawSnowman(g,Math.round(mx*2)/2,Math.round(my*2)/2,1,man);
    // 날리는 것
    if(B.p&&ps.length<W*.3&&Math.random()<.5)ps.push({x:Math.random()*W*1.1-W*.05,y:-2,q:B.p[Math.random()*3|0],r:Math.random()*6,v:.12+Math.random()*.2,w:B.m==='winter'?1:2});ps=ps.filter(p=>p.y<ty(clamp(p.x,0,W)));for(const p of ps){p.y+=p.v;p.x+=Math.sin(T+p.r)*.14+(B.m==='fall'?.07:0);g.fillStyle=p.q;g.fillRect(Math.floor(p.x),Math.floor(p.y),p.w,1);}};
  requestAnimationFrame(F);}
