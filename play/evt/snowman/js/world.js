// ───────── 땅속 만들기: 씨앗 숫자가 같으면 같은 땅이 나온다 ─────────
// 굴은 언제나 방의 위쪽으로 이어져서, 방 아래쪽에는 물이 고인다
// 밤마다 넓어지는 땅. 아홉째 밤의 넓이가 끝이고, 그 뒤의 새 밤은 같은 넓이 안에서 모양을 바꾼다
const SIZE=[[768,512],[1024,640],[1024,640],[1280,768],[1280,768],[1536,896],[1536,896],[1792,1024],[1792,1024]];
const SHAPE={wide:{s:[2304,768],d:'옆으로 길고 긴 땅이에요.'},deep:{s:[1280,1408],d:'아래로 깊고 깊은 땅이에요.'},maze:{s:[1536,1024],d:'작은 굴이 얽히고설킨 땅이에요.'},cave:{s:[1792,1024],d:'아주 커다란 동굴이 숨어 있는 땅이에요.'}};
// 큰 공간: 화면을 가득 채우는 곳. [너비, 높이]의 절반
const GRAND={sea:[150,60],forest:[138,62],icehall:[130,60],meadow:[134,56],starcave:[112,56],volcano:[126,56],crystal:[116,54]};
function makeWorld(o){
  const [W,H]=o.last?[1536,896]:o.free?(SHAPE[o.shape]||SHAPE.cave).s:SIZE[o.n||0]||SIZE[8],BIG=W>768,AR=(W-40)*(H-170)/((768-40)*(512-170));
  const data=new Uint8Array(W*H*4),wall=new Uint8Array(W*H),surf=new Int16Array(W),tree=BIG?W>>1:400;let sd=(o.seed*2654435761)>>>0;const R=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},ri=(a,b)=>a+R()*(b-a)|0,so=o.seed*37%9000;
  const put=(x,y,m,f=0,b,g)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;let v=hash(x,y)*255|0;if(m===1){const r=hash(((x+((y>>1)*7))>>3),y>>1);v=r>.86?7:r>.74?4:(hash(x>>1,y>>1)*7)|0;}else if(m===2||m===16){const r=hash(x>>2,y>>1);v=r>.93?7:r>.86?6:(hash(x>>1,y>>1)*6)|0;}data[i]=m;data[i+1]=g??v;data[i+2]=b??(m===9||m===29?255:0);data[i+3]=f;};
  const get=(x,y)=>data[((y|0)*W+(x|0))*4],N=(x,y,s)=>{x+=so;const X=x/s,Y=y/s,a=Math.floor(X),b=Math.floor(Y),u=X-a,v=Y-b,f=t=>t*t*(3-2*t);return (hash(a,b)*(1-f(u))+hash(a+1,b)*f(u))*(1-f(v))+(hash(a,b+1)*(1-f(u))+hash(a+1,b+1)*f(u))*f(v);};
  for(let x=0;x<W;x++){const h=150+Math.sin(x*.014+so)*8+Math.sin(x*.037+1)*4,k=Math.min(1,Math.max(0,(Math.abs(x-tree)-110)/70));surf[x]=148*(1-k)+(BIG?h+(Math.sin(x*.0061+so)*13+Math.sin(x*.0173+so*2)*5)*Math.min(1,Math.max(0,(Math.abs(x-tree)-180)/160)):h)*k|0;}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(y<surf[x])continue;wall[y*W+x]=1;let m=1;if(x<10+hash(1,y>>2)*6||x>W-11-hash(2,y>>2)*6||y>H-14-hash(x>>2,3)*7)m=16;else if(y<surf[x]+5+hash(x>>2,8)*3)m=5;else if(y>H-107+Math.sin(x*.03+so)*8+Math.sin(x*.011)*12)m=2;else if(N(x,y,17)>(BIG?.83-.13*(y-150)/(H-150):.8))m=2;put(x,y,m);}
  const terr=m=>m===1||m===2||m===5,ell=(cx,cy,rx,ry,m,f,rough=.14)=>{for(let y=-ry-2;y<=ry+2;y++)for(let x=-rx-2;x<=rx+2;x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry)+(N(cx+x,cy+y,7)-.5)*rough;if(d<1&&get(cx+x,cy+y)!==16)put(cx+x,cy+y,m,f);}};
  const blob=(cx,cy,r,m,any)=>{for(let y=-r-2;y<=r+2;y++)for(let x=-r*1.4-2;x<=r*1.4+2;x++)if(Math.hypot(x/1.25,y)/(r*(.78+.44*N((cx+x)*3,(cy+y)*3,8)))<1&&(any||terr(get(cx+x,cy+y))))put(cx+x,cy+y,m);};
  const tun=(a,b,c,d,w=11)=>{const n=Math.hypot(c-a,d-b)/2|0,px=-(d-b),py=c-a,l=Math.hypot(px,py)||1,k=(R()-.5)*Math.min(46,n*.8);for(let i=0;i<=n;i++){const t=i/n,q=Math.sin(t*3.1416)*k;ell(a+(c-a)*t+px/l*q|0,b+(d-b)*t+py/l*q|0,w,w,0,0,.2);}};
  const fill=(x,y,rx,ry,m,lv,f=0)=>{for(let a=-rx;a<=rx;a++)for(let b=0;b<=ry+(rx>100?10:2);b++){const u=a/rx;if(!get(x+a,y+b)&&(a*a)/(rx*rx)+(b*b)/((ry+2)*(ry+2))<(rx>100?1.3:1.04)&&b>ry*(lv-(m===4||m===35?0:.3*u**4)))put(x+a,y+b,m,f);}};
  const room=(r,m=3,lv=.7)=>{ell(r.x,r.y,r.rx,r.ry,0);if(m)fill(r.x,r.y,r.rx,r.ry,m,lv);};
  // 큰 공간은 벽이 울퉁불퉁하다. 물은 어디나 같은 높이까지 찬다
  const hall=(r,m,e)=>{const {x,y,rx,ry}=r;for(let b=-ry-e-8;b<=ry+e+8;b++)for(let a=-rx-e-10;a<=rx+e+10;a++){const d=(a*a)/((rx+e)**2)+(b*b)/((ry+e)**2)+(N(x+a,y+b,34)-.5)*.42+(N(x+a,y+b,9)-.5)*.1;if(d<.98&&get(x+a,y+b)!==16)put(x+a,y+b,m===7?6:m);}};
  const flood=(r,lv,m=4,f=0)=>{for(let b=r.ry*lv|0;b<=r.ry+10;b++)for(let a=-r.rx-10;a<=r.rx+10;a++)if(!get(r.x+a,r.y+b)&&inHall(r,a,b))put(r.x+a,r.y+b,m,f);},inHall=(r,a,b)=>(a*a)/(r.rx**2)+(b*b)/(r.ry**2)+(N(r.x+a,r.y+b,34)-.5)*.42+(N(r.x+a,r.y+b,9)-.5)*.1<.98;
  const hearth=(x,y)=>{ell(x,y,10,8,0);for(let a=-5;a<=5;a++)for(let b=0;b<3;b++)put(x+a,y+5+b,9,2);for(let a=-8;a<=8;a++)put(x+a,y+8,2);};
  const vines=(r,n)=>{for(let k=0;k<n;k++){const x=r.x+ri(-r.rx*.7,r.rx*.7);let y=r.y-r.ry-6;while(get(x,y)&&y<r.y)y++;const L=ri(5,13);for(let q=0;q<L;q++)if(!get(x,y+q))put(x,y+q,14,0,0,0);}};
  const floorY=(x,y)=>{while(y<H-14&&(!get(x,y)||get(x,y)===14))y++;return y;};
  // 새 방을 꾸미는 손길들: 천장 찾기, 뾰족한 기둥, 나무 한 그루, 바닥에 뿌리기, 물풀, 이끼, 등불 기둥
  const top=(a,y0,y)=>{let b=y0;while(get(a,b)&&b<y)b++;return b;};
  const spike=(a,b,L,m,d=1)=>{const w=1+L/13|0;for(let q=0;q<L;q++)for(let c=-w*(1-q/L);c<=w*(1-q/L);c++)if(!get(a+c,b+q*d)||get(a+c,b+q*d)===37||get(a+c,b+q*d)===5)put(a+c,b+q*d,m);};
  const mkTree=(a,y,L,w)=>{const b=floorY(a,y);for(let q=1;q<=L;q++)for(let c=0;c<2;c++)if(!get(a+c,b-q))put(a+c,b-q,8);for(let c=-w;c<=w;c++)for(let q=-w;q<=w;q++){const d=(c*c)/(w*w)+(q*q)/(w*w*.4)+(N(a+c,b+q,4)-.5)*.55;if(d<1&&!get(a+c,b-L-q)){const fl=hash(a+c,q+7)<.07;put(a+c,b-L-q,fl?15:42,0,0,fl?ri(0,255):0);}}};
  const sprinkle=(r,m,p)=>{for(let a=-r.rx;a<=r.rx;a++){const X=r.x+a,b=floorY(X,r.y)-1;if(b>r.y-r.ry&&!get(X,b)&&get(X,b+1)===1&&R()<p)put(X,b,m,0,0,0);}};
  const weeds=(r,n)=>{for(let k=0;k<n;k++){const a=r.x+ri(-r.rx*.75,r.rx*.75);let b=r.y;while(b<r.y+r.ry+6&&(get(a,b)===4||!get(a,b)))b++;for(let q=1,L=ri(4,13);q<=L;q++)if(get(a,b-q)===4)put(a,b-q,47,0,0,0);}};
  const mossy=(r,n=70)=>{for(let k=0;k<n;k++){const a=r.x+ri(-r.rx-2,r.rx+2),b=r.y+ri(-r.ry-2,r.ry+2);if(!get(a,b)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>get(a+i,b+j)===2))put(a,b,43,0,0,0);}};
  const lamp=(a,y)=>{const b=floorY(a,y);for(let q=1;q<=5;q++)put(a,b-q,24);for(let c=-1;c<=1;c++)for(let q=6;q<=8;q++)put(a+c,b-q,45);};
  // ── 자리 잡기 ──
  const rooms=[],fits=(x,y,a,b)=>x-a>24&&x+a<W-24&&y-b>176&&y+b<H-24&&rooms.every(q=>Math.abs(q.x-x)>q.rx+a+12||Math.abs(q.y-y)>q.ry+b+13);
  const add=(id,a,b,y0,y1,x0=40,x1=W-40)=>{for(let t=0;t<300;t++){const x=ri(x0,x1),y=ri(y0,y1);if(fits(x,y,a,b)){const r={id,x,y,rx:a,ry:b};rooms.push(r);return r;}}return null;};
  const deep=o.last?300:BIG?Math.min(H-120,o.free?ri(300,H-150):292+(o.n||0)*44):Math.min(415,255+(o.n||0)*19),[ma,mb]=o.room;
  let main;if(o.last){main={id:'main',x:tree,y:318,rx:ma,ry:mb};rooms.push(main);}else{const s=o.n===0?-1:R()<.5?-1:1,far=Math.min(W/2-110,o.free?ri(260,620):215+(o.n||0)*56);main=(BIG?add('main',ma,mb,deep-26,Math.min(H-26-mb,deep+26),Math.max(70+ma,tree+s*far-70),Math.min(W-70-ma,tree+s*far+70)):add('main',ma,mb,Math.max(220,deep-22),Math.min(H-26-mb,deep+22),s<0?60:470,s<0?300:710))||add('main',ma,mb,230,440);}
  const LM={lake:[40,20],hearth:[36,20],ice:[38,21],clock:[34,22],garden:[42,22],root:[36,22],pottery:[36,20],circuit:[44,20],grove:[42,22],cloud:[42,26],vault:[30,18],star:[30,18],
   salt:[38,20],geode:[32,20],magma:[40,20],orchard:[46,26],spring:[38,20],belfry:[40,22],frostc:[38,21],kelp:[40,22],bounce:[34,25],shrine:[36,20],lawn:[42,20]},MINN={magma:3,geode:2,belfry:2,bounce:4,shrine:3};
  if(!BIG){for(const k of o.land)add(k,...LM[k],205,455);add(['lake','garden','ice','hearth'][ri(0,4)],36,20,200,455);}
  else{
    // 큰 공간을 먼저 놓는다. 소원 방을 덮치지 않게, 물은 소원 방보다 아래나 멀리
    for(const k of o.grand||[]){const [a0,b0]=GRAND[k],z=o.shape==='cave'?1.3:1,a=a0*z|0,b=b0*z|0,L=k==='meadow'?[205+b,H*.55]:k==='icehall'?[210+b,H*.6]:k==='sea'?[H*.36,H-40-b]:k==='volcano'?[H*.52,H-34-b]:[H*.42,H-34-b];add(k,a,b,Math.max(196+b,L[0]|0),Math.max(200+b,L[1]|0),40+a,W-40-a);}
    // 이 밤의 방들은 친구 쪽으로 가는 길 둘레에 모인다
    const mx=main.x,my=main.y,nx0=Math.max(70,Math.min(mx,tree)-260),nx1=Math.min(W-70,Math.max(mx,tree)+260);for(const k of o.land)add(k,...LM[k],205,Math.min(H-60,my+190),nx0,nx1);
    // 나머지는 깊이에 어울리는 방으로 채운다. 위는 뿌리와 꽃밭, 가운데는 물과 흙, 아래는 버섯과 불과 별
    const Zn=[['root','garden','ice','root','garden','orchard','lawn','orchard'],['lake','pottery','ice','clock','hollow','lake','spring','salt','belfry','bounce','frostc','kelp'],['grove','hearth','circuit','vault','star','grove','hollow','magma','geode','shrine','salt','star']],ct=Math.round((AR-1)*(o.shape==='maze'?8:4.6)),mz=o.shape==='maze'?.8:1;
    for(let k=0;k<ct;k++){const y=ri(205,H-60),t=(y-190)/(H-250),Q=Zn[t<.3?0:t<.62?1:2],id0=Q[ri(0,Q.length)],id=!o.free&&(MINN[id0]||0)>(o.n||0)?'hollow':id0,[a,b]=id==='hollow'?[ri(34,62),ri(20,36)]:LM[id],q=(id==='clock'||id==='vault'||id==='pottery'||id==='circuit'?1:1+R()*.7)*mz;add(id,a*q|0,b*q|0,Math.max(200+b*q,y-50)|0,Math.min(H-34-b*q,y+50)|0);}
  }
  const by=main.y,g0=BIG?add('gift',15,12,230,Math.min(H-40,by+150),Math.max(50,main.x-330),Math.min(W-50,main.x+330))||add('gift',15,12,230,H-40):add('gift',15,12,250,470),t0=BIG?add('top',15,12,200,380,tree-360,tree+360)||add('top',15,12,200,H-60):add('top',15,12,200,380);
  const gx=[];if(BIG)for(let k=0;k<Math.round(AR*.7);k++){const q=add('gift',15,12,240,H-36);if(q)gx.push([q.x,q.y+5]);}
  let fz=null;if(o.fos){const m=fosMap(o.fos),r=(BIG&&add('fossil',(m.W>>1)+4,(m.H>>1)+4,215,Math.min(H-70,main.y+120),Math.max(70,Math.min(main.x,tree)-160),Math.min(W-70,Math.max(main.x,tree)+160)))||add('fossil',(m.W>>1)+4,(m.H>>1)+4,205,440)||add('fossil',(m.W>>1)+2,(m.H>>1)+2,190,455);if(r)fz={k:o.fos,x:r.x-(m.W>>1),y:r.y-(m.H>>1),w:m.W,h:m.H};}
  // ── 방 꾸미기 ──
  const P={};
  for(const r of rooms){const {x,y,rx,ry}=r;
    if(r.id==='fossil'){const m=fosMap(o.fos);ell(x,y,rx-1,ry-1,1);for(let j=0;j<m.H;j++)for(let i=0;i<m.W;i++)if(m.b[j*m.W+i])put(fz.x+i,fz.y+j,16,32);}
    else if(r.id==='main'){room(r,['feed','grass','tree'].includes(o.wish)||o.last?1:3,o.wish==='raise'?.84:.74);if(o.wish==='steam'||o.wish==='frost')hearth(x-rx+15,y+ry-14|0);if(o.wish==='snow')vines(r,4);
      if(o.wish==='frost')for(let k=0;k<9;k++){const a=x+ri(-rx*.7,rx*.7);spike(a,top(a,y-ry-4,y),ri(4,9),6);}}
    else if(r.id==='lake'){room(r,3,.8);fill(x,y,rx,ry,4,.34);vines(r,3);}
    else if(r.id==='hearth'){room(r);hearth(x+rx*.45|0,y+ry-9);}
    else if(r.id==='ice'){ell(x,y,rx+4,ry+4,6,0,.3);room(r,5,.55);for(let k=0;k<9;k++){const a=x+ri(-rx*.8,rx*.8);let b=y-ry-4;while(get(a,b)&&b<y)b++;const L=ri(3,10);for(let q=0;q<L;q++){put(a,b+q,6);if(q<L*.4)put(a+1,b+q,6);}}}
    else if(r.id==='clock'){room(r);for(let a=-13;a<=13;a++){put(x+a,y+3,23);}for(let b=-11;b<=3;b++){put(x-13,y+b,23);put(x+13,y+b,23);for(let a=-12;a<=12;a++)if(b>-8&&b<3)put(x+a,y+b,4);}for(let b=4;b<ry;b++)for(const a of[-11,11])if(!get(x+a,y+b))put(x+a,y+b,8);}
    else if(r.id==='garden'){room(r,1,.6);vines(r,6);for(let k=0;k<26;k++){const a=x+ri(-rx*.8,rx*.8),b=floorY(a,y)-1;if(R()<.35)for(let q=0,L=ri(3,8);q<L;q++)put(a,b-q,q===L-1?15:14,0,q===L-1?9:0,q===L-1?ri(0,255):0);else put(a,b,13);}}
    else if(r.id==='root'){room(r);for(let k=0;k<7;k++){let a=x+ri(-rx,rx),b=y-ry-3,s=(R()-.5)*1.4;for(let q=0;q<ry*2.3;q++){a+=s+(R()-.5)*1.3;b++;for(let c=0;c<3-q/22;c++)if(get(a+c,b)!==16)put(a+c,b,8);}}}
    else if(r.id==='pottery'){room(r);hearth(x-rx*.45|0,y+ry-9);for(const [a,s] of[[8,1],[21,.75]]){const X=x+a,Y=floorY(X,y);for(let b=0;b<11*s;b++){const w=(4+Math.sin(b/(11*s)*3)*4)*s;for(let c=-w;c<=w;c++)if(Math.abs(c)>w-1.6||b<1.6)put(X+c,Y-1-b,24);}}blob(x+rx-4,y+4,7,20);}
    else if(r.id==='circuit'){room(r);const Y=y+ry*.45|0;for(let a=-rx+6;a<=rx-6;a++)if(Math.abs(a)>5)for(let b=0;b<2;b++)put(x+a,Y+b,18);for(const a of[-rx+9,-14,14,rx-9]){for(let b=1;b<9;b++)put(x+a,Y-b,18);for(let c=-3;c<=3;c++)for(let b=-3;b<=3;b++)if(c*c+b*b<11)put(x+a+c,Y-11+b,27);}}
    else if(r.id==='grove'){room(r,1,.6);for(let k=0;k<3;k++){const a=x-24+k*22,b=floorY(a,y);for(let c=-7;c<8;c++)for(let q=0;q<4;q++)put(a+c,b-q+(hash(c,k)<.3?1:0),q===3&&hash(c,k+5)<.7?29:8);}for(let k=0;k<11;k++){const a=x+ri(-rx*.8,rx*.8),b=floorY(a,y),L=ri(3,8),w=ri(2,4);for(let q=1;q<=L;q++)put(a,b-q,30,0,0,20);for(let c=-w;c<=w;c++)for(let q=0;q<=2-Math.abs(c)/w*1.4;q++)put(a+c,b-L-q,30,0,0,205+ri(0,40));}}
    else if(r.id==='cloud'){room(r,5,.62);}
    else if(r.id==='vault'){room(r,2,.7);for(let a=-12;a<=12;a++)for(let b=0;b<11;b++){const e=Math.abs(a)>10||b<2;put(x+a,y+ry*.7-b|0,e?23:28);}}
    else if(r.id==='star'){room(r,19,.6);}
    else if(r.id==='salt'){room(r,37,.62);for(let k=0;k<8;k++){const a=x+ri(-rx*.8,rx*.8);spike(a,top(a,y-ry-4,y),ri(4,10),38);}}
    else if(r.id==='geode'){ell(x,y,rx+3,ry+3,2,0,.25);ell(x,y,rx,ry,38,0,.3);ell(x,y,rx-3,ry-3,0,0,.5);for(let k=0;k<18;k++){const t=R()*6.283,L=ri(3,9);for(let q=0;q<L;q++)put(x+Math.cos(t)*(rx-3-q)|0,y+Math.sin(t)*(ry-3-q)|0,38);}fill(x,y,rx-3,ry-3,37,.82);}
    else if(r.id==='magma'){ell(x,y,rx+4,ry+4,2,0,.3);ell(x,y,rx,ry,0);fill(x,y,rx,ry,36,.9);fill(x,y,rx,ry,35,.52,2);for(let k=0;k<6;k++){const a=x+ri(-rx*.8,rx*.8);spike(a,top(a,y-ry-4,y),ri(3,8),36);}}
    else if(r.id==='orchard'){room(r,1,.72);for(let k=0;k<3;k++)mkTree(x+(k-1)*rx*.56+ri(-4,4)|0,y,ri(9,ry*.95|0),ri(7,10));sprinkle(r,49,.75);for(let k=0;k<8;k++){const a=x+ri(-rx*.8,rx*.8),b=floorY(a,y)-1;if(!get(a,b))put(a,b,41);}}
    else if(r.id==='spring'){ell(x,y,rx+3,ry+3,2,0,.3);room(r,2,.72);fill(x,y,rx,ry,4,.4);weeds(r,7);mossy(r);for(let b=ry*.3|0;b<=ry+4;b++)for(let a=-rx*.7|0;a<=rx*.7;a++)if(get(x+a,y+b)===2)data[(((y+b)|0)*W+((x+a)|0))*4+3]|=2;} // 온천: 바닥 돌이 따뜻하다
    else if(r.id==='belfry'){room(r,2,.84);for(let k=0;k<8;k++){const X=x-30+k*8,Y=y+ry*.62-k*3|0;for(let a=0;a<6;a++)for(let b=0;b<2;b++)put(X+a,Y+b,46,0,0,1);}}
    else if(r.id==='frostc'){ell(x,y,rx+4,ry+4,6,0,.3);room(r,5,.7);for(let k=0;k<14;k++){let a=x+ri(-rx*.8,rx*.8),b=top(a,y-ry-4,y);for(let q=0,L=ri(4,12);q<L;q++){if(!get(a,b))put(a,b,44);if(R()<.4&&!get(a+1,b))put(a+1,b,44);a+=ri(-1,2);b++;}}lamp(x,y);}
    else if(r.id==='kelp'){room(r,3,.84);fill(x,y,rx,ry,4,.3);weeds(r,14);}
    else if(r.id==='bounce'){ell(x,y,rx,ry,0,0,.2);fill(x,y,rx,ry,48,.74);for(let k=0;k<3;k++){const X=x+(k-1)*rx*.5|0,Y=y+ry*(.3-k*.28)|0;for(let a=-5;a<=5;a++)for(let b=0;b<2;b++)if(!get(X+a,Y+b))put(X+a,Y+b,48);}}
    else if(r.id==='shrine'){room(r,2,.8);for(const a of[-rx*.5|0,0,rx*.5|0])lamp(x+a,y);}
    else if(r.id==='lawn'){room(r,1,.66);sprinkle(r,49,.9);for(let k=0;k<12;k++){const a=x+ri(-rx*.8,rx*.8),b=floorY(a,y)-1;if(get(a,b)&&get(a,b)!==49)continue;for(let q=0,L=ri(3,7);q<L;q++)put(a,b-q,q===L-1?15:14,0,q===L-1?9:0,q===L-1?ri(0,255):0);}}
    else if(GRAND[r.id]){const id=r.id;
      if(id==='icehall')hall(r,7,6);if(id==='volcano'||id==='crystal')hall(r,2,6);hall(r,0,0);
      if(id==='volcano'){for(let k=0;k<4;k++){const a=x+(k-1.5)*rx*.46+ri(-10,10)|0,b=floorY(a,y),w=ri(12,22),h=(ry*(.42+R()*.34))|0;for(let c=-w;c<=w;c++){const t=h*(1-(c/w)**2);for(let q=0;q<t;q++)if(!get(a+c,b-q))put(a+c,b-q,q>t-3?36:2);}if(k%2)for(let c=-2;c<=2;c++)put(a+c,b-h,9,2);}
        for(let k=0;k<20;k++){const a=x+ri(-rx*.9,rx*.9);spike(a,top(a,y-ry-8,y),ri(5,20),k%3?36:2);}flood(r,.6,35,2);}
      if(id==='crystal'){fill(x,y,rx,ry,37,.8);for(let k=0;k<26;k++){const a=x+ri(-rx*.9,rx*.9);spike(a,top(a,y-ry-8,y),ri(8,ry*.95|0),38);}for(let k=0;k<7;k++){const a=x+ri(-rx*.75,rx*.75);spike(a,floorY(a,y),ri(10,30),38,-1);}for(let k=0;k<8;k++)blob(x+ri(-rx*.7,rx*.7),y+ry*.7|0,4,19,1);}
      if(id==='sea'){fill(x,y,rx,ry,3,.84);for(let k=0;k<3;k++){const a=x+(k-1)*rx*.52+ri(-14,14)|0,b=floorY(a,y),w=ri(16,28),h=(ry*(.5+R()*.35))|0;for(let c=-w;c<=w;c++)for(let q=0;q<h*(1-(c/w)**2);q++)if(!get(a+c,b-q)||get(a+c,b-q)===3)put(a+c,b-q,q>h*(1-(c/w)**2)-3?3:1);}flood(r,.02);vines(r,16);}
      if(id==='forest'){fill(x,y,rx,ry,1,.62);const n=9;for(let k=0;k<n;k++){const a=x+((k+.5)/n*2-1)*rx*.8+ri(-7,7)|0,b=floorY(a,y),L=ri(ry*.35|0,ry*1.05|0),w=ri(11,24),t=w>17?2:1;for(let q=1;q<=L;q++)for(let c=-t;c<=t;c++)if(!get(a+c+Math.sin(q*.07+k)*2,b-q))put(a+c+Math.sin(q*.07+k)*2,b-q,30,0,0,20);for(let c=-w;c<=w;c++){const u=1-(c/w)**2;for(let q=-2*(Math.abs(c)>w*.6?1:0);q<=u*w*.52+1;q++)if(!get(a+c,b-L-q))put(a+c,b-L-q,30,0,0,205+ri(0,40));}}for(let k=0;k<34;k++){const a=x+ri(-rx*.85,rx*.85),b=floorY(a,y),L=ri(3,8),w=ri(2,4);if(get(a,b)===30)continue;for(let q=1;q<=L;q++)put(a,b-q,30,0,0,20);for(let c=-w;c<=w;c++)for(let q=0;q<=2-Math.abs(c)/w*1.4;q++)put(a+c,b-L-q,30,0,0,205+ri(0,40));}for(let k=0;k<4;k++){const a=x+ri(-rx*.7,rx*.7),b=floorY(a,y);if(get(a,b)===30)continue;for(let c=-11;c<12;c++)for(let q=0;q<4;q++)if(!get(a+c,b-q))put(a+c,b-q,q===3&&hash(c,k+5)<.7?29:8);}}
      if(id==='icehall'){fill(x,y,rx,ry,5,.66);for(let k=0;k<30;k++){const a=x+ri(-rx*.9,rx*.9);let b=y-ry-8;while(get(a,b)&&b<y)b++;const L=ri(8,ry*1.05),w=1+L/13|0;for(let q=0;q<L;q++)for(let c=-w*(1-q/L);c<=w*(1-q/L);c++)if(!get(a+c,b+q))put(a+c,b+q,6);}for(let k=0;k<5;k++){const a=x+ri(-rx*.75,rx*.75),b=floorY(a,y),L=ri(12,34),w=ri(3,7);for(let q=0;q<L;q++)for(let c=-w*(1-q/L);c<=w*(1-q/L);c++)if(!get(a+c,b-q)||get(a+c,b-q)===5)put(a+c,b-q,6);}}
      if(id==='meadow'){fill(x,y,rx,ry,1,.6);for(let k=0;k<4;k++){const a=x+(k-1.5)*rx*.42+ri(-9,9)|0,b=floorY(a,y),L=ri(24,42);for(let q=0;q<L;q++)for(let c=-2;c<=2;c++)if(!get(a+c,b-q))put(a+c,b-q,8);for(let c=-17;c<=17;c++)for(let q=-9;q<=9;q++){const u=(c*c)/280+(q*q)/80+(N(a+c,b+q,4)-.5)*.5;if(u<1&&!get(a+c,b-L-q))put(a+c,b-L-q,hash(a+c,q)<.13?15:42,0,0,hash(a+c,q)<.13?ri(0,255):0);}}vines(r,22);sprinkle(r,49,.8);for(let k=0;k<96;k++){const a=x+ri(-rx*.9,rx*.9),b=floorY(a,y)-1;if(get(a,b))continue;if(R()<.62)for(let q=0,L=ri(3,11);q<L;q++)put(a,b-q,q===L-1?15:14,0,q===L-1?9:0,q===L-1?ri(0,255):0);else put(a,b,13);}}
      if(id==='starcave'){fill(x,y,rx,ry,19,.7);for(let k=0;k<22;k++){const a=x+ri(-rx*.9,rx*.9);let b=y-ry-8;while(get(a,b)&&b<y)b++;const L=ri(5,24);for(let q=0;q<L;q++)for(let c=0;c<(q<L*.5?3:q<L*.8?2:1);c++)if(!get(a+c,b+q))put(a+c,b+q,23);}for(let k=0;k<12;k++){const a=x+ri(-rx*.8,rx*.8),b=y+ri(-ry*.6,ry*.25),w=ri(5,14);for(let c=-w;c<=w;c++)for(let q=0;q<3*(1-(c/w)**2)+1;q++)if(!get(a+c,b+q))put(a+c,b+q,q?2:19);}}
    }
    else if(r.id==='hollow'){ell(x,y,rx,ry,0,0,.5);if(R()<.5)fill(x,y,rx,ry,[1,3,5][ri(0,3)],.7);vines(r,ri(0,4));}
    else ell(x,y,rx,ry,0,0,.3);
    if(r.id==='gift'){for(let a=-13;a<=13;a++)for(let b=6;b<9;b++)put(x+a,y+b,1);}}
  // ── 굴 잇기: 가까운 방끼리, 방의 위쪽으로 ──
  const link=rooms.filter(r=>r.id!=='gift'&&r.id!=='fossil'),up=r=>r.y-r.ry*.42|0,ent=o.last?tree-120:tree-150;const seen=[{x:ent,y:surf[ent]+4,ry:0}];if(W>=1280)for(const e of[tree+ri(250,330),tree-ri(400,480)])if(e>60&&e<W-60)seen.push({x:e,y:surf[e]+4,ry:0,o:1});
  while(link.length){let best=1e9,bi=0,bj=0;link.forEach((r,i)=>seen.forEach((q,j)=>{const d=Math.hypot(r.x-q.x,(up(r)-(q.ry?up(q):q.y))*1.1)+(!q.ry&&(j===0?seen.length>1:1)?120:0);if(d<best){best=d;bi=i;bj=j;}}));const r0=link.splice(bi,1)[0],q0=seen[bj],wet=q=>GRAND[q.id]||q.id==='lake'||q.id==='magma'||q.id==='kelp'||q.id==='spring',flipT=BIG&&wet(r0)&&q0.ry&&up(q0)>r0.y-r0.ry*.2,[r,q]=flipT?[q0,r0]:[r0,q0];
    // 물이 찬 곳에서 아래로 갈 때는 옆으로 돌아 내려가, 물이 저절로 빠지지 않게 한다
    if(BIG&&wet(q)&&up(r)>q.y-q.ry*.2){const s=(r.x<q.x?q.x-q.rx-34>30:q.x+q.rx+34>W-30)?-1:1,e=q.rx+(GRAND[q.id]?36:22),c=q.x+s*e;tun(q.x+s*q.rx*.6|0,up(q),c,up(q)+4);if(up(r)>q.y+q.ry*.5){tun(c,up(q)+4,c,q.y+q.ry+16);tun(c,q.y+q.ry+16,r.x,up(r));}else tun(c,up(q)+4,r.x,up(r));seen.push(r0);continue;}
    tun(q.x,q.ry?up(q):q.y-8,r.x+(q.x<r.x?-r.rx*.6:r.rx*.6)|0,up(r));seen.push(r0);}
  if(o.last)tun(ent,surf[ent],main.x-main.rx*.6|0,up(main));
  // 소원 방의 바닥은 새지 않게 다시 다진다
  for(let y=main.y+main.ry*.15|0;y<main.y+main.ry+6;y++)for(let x=main.x-main.rx-7;x<=main.x+main.rx+7;x++){const d=((x-main.x)/main.rx)**2+((y-main.y)/main.ry)**2;if(d>1.06&&((x-main.x)/(main.rx+6))**2+((y-main.y)/(main.ry+6))**2<1&&!get(x,y))put(x,y,1);}
  // 물이 담긴 방은 굴을 판 뒤에 다시 채운다
  for(const r of rooms){if(r.id==='lake')fill(r.x,r.y,r.rx,r.ry,4,.34);if(r.id==='kelp')fill(r.x,r.y,r.rx,r.ry,4,.3);if(r.id==='spring')fill(r.x,r.y,r.rx,r.ry,4,.4);if(r.id==='magma')fill(r.x,r.y,r.rx,r.ry,35,.52,2);
   if(r.id==='volcano'){const e=9;for(let b=r.ry*.3|0;b<=r.ry+20;b++)for(let a=-r.rx-20;a<=r.rx+20;a++){const X=r.x+a,Y=r.y+b,n=(N(X,Y,34)-.5)*.42+(N(X,Y,9)-.5)*.1;if((a*a)/(r.rx**2)+(b*b)/(r.ry**2)+n>=.98&&(a*a)/((r.rx+e)**2)+(b*b)/((r.ry+e)**2)+n<1.02&&(!get(X,Y)||get(X,Y)===35))put(X,Y,2);}flood(r,.6,35,2);}
   if(r.id==='sea'){const e=9;for(let b=0;b<=r.ry+20;b++)for(let a=-r.rx-20;a<=r.rx+20;a++){const X=r.x+a,Y=r.y+b,n=(N(X,Y,34)-.5)*.42+(N(X,Y,9)-.5)*.1;if((a*a)/(r.rx**2)+(b*b)/(r.ry**2)+n>=.98&&(a*a)/((r.rx+e)**2)+(b*b)/((r.ry+e)**2)+n<1.02&&(!get(X,Y)||get(X,Y)===4))put(X,Y,1);}flood(r,.04);}}
  // 물웅덩이: 소원 방 위쪽에서 굴에 닿지 않는 자리를 찾는다. 물길은 아이가 낸다
  let pond=null;if(o.wish==='pool'||o.wish==='raise'){let best=1e9;for(const [a,b] of[[38,17],[30,14],[24,12],[18,10]]){for(let y=main.y+main.ry*.2;y>168+b;y-=4)for(let x=Math.max(50,main.x-240);x<Math.min(W-50,main.x+240);x+=6){const c=Math.hypot(x-main.x,(y-(main.y-main.ry-b-14))*1.3)+(y>main.y-main.ry?60:0);if(c>=best||c>230)continue;let ok=1;for(let q=0;q<40&&ok;q++){const t=q*.157;for(const k of[.4,.8,1])if(!terr(get(x+Math.cos(t)*(a+9)*k,y+Math.sin(t)*(b+8)*k)))ok=0;}if(ok){best=c;pond=[x,y|0,a,b];}}if(pond)break;}
    if(pond){ell(...pond,4,0,.3);rooms.push({id:'pond',x:pond[0],y:pond[1],rx:pond[2]+3,ry:pond[3]+3});}}
  // ── 재료 묻기 ──
  const pool=[...o.need,...o.need,...o.need,...o.need,3,4,5,6,8,2,...(o.n>0||o.free?[37]:[]),...(o.n>1||o.free?[13,17,41]:[]),...(o.n>2||o.free?[18]:[]),...(o.n>4||o.free?[19]:[])];const near=(x,y,r)=>rooms.some(q=>Math.hypot((q.x-x)/(q.rx+r+3),(q.y-y)/(q.ry+r+3))<1);
  const dry=(x,y,r)=>{if(Math.abs(x-main.x)<main.rx+r*1.4+12&&y<main.y+main.ry&&(o.wish==='pool'||o.wish==='raise')&&y>main.y-main.ry-r-12)return false;for(let b=-r-5;b<=r+5;b+=2)for(let a=-r*1.4-5;a<=r*1.4+5;a+=2)if(!get(x+a,y+b))return false;return true;}; // 물웅덩이는 굴에서 떨어뜨려 저절로 새지 않게 한다
  let hn=0;const drop=(m,x0,x1,y0,y1)=>{if(m===7&&BIG&&++hn>4+AR)return;for(let t=0;t<60;t++){const r=BIG&&t<20&&R()<.3?ri(14,24):ri(8,13),x=ri(x0,x1),y=ri(y0,y1);if(!near(x,y,r)&&terr(get(x,y))&&(m!==4||(BIG||y<430)&&dry(x,y,r))){if(m===7){hearth(x,y);}else blob(x,y,r,m);return;}}};
  for(const m of new Set(o.need))drop(m,Math.max(30,main.x-120),Math.min(W-30,main.x+120),Math.max(185,main.y-95),Math.min(H-30,main.y+70));
  for(const m of pool)drop(m,28,W-28,185,H-30);for(let k=0;k<(BIG?AR*33-pool.length:13);k++)drop(pool[ri(0,pool.length)],28,W-28,185,H-30);
  if(o.wish==='steam'&&dry(main.x-main.rx-2,main.y-main.ry-14,11))blob(main.x-main.rx-2,main.y-main.ry-14,11,4);
  for(let k=0;k<230*AR;k++){const x=ri(20,W-30),y=ri(172,H-28),w=ri(2,7),h=ri(2,5);for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(((a>0&&a<w-1)||(b>0&&b<h-1)||w<4)&&(get(x+a,y+b)===1||get(x+a,y+b)===2)){put(x+a,y+b,2);data[((y+b)*W+x+a)*4+1]=6+(k&1);}}
  // 그래도 소원 방으로 흘러들 물이 있으면 얼려 둔다 (방에서 거꾸로 거슬러 올라가며 찾는다)
  if(!o.last){const pass=m=>[0,4,7,11,12,14,15,25,26,35,39,40,42,43,44,47,49].includes(m),seen=new Uint8Array(W*H),q=[];for(let y=main.y-main.ry*.6|0;y<main.y+main.ry+2;y++)for(let x=main.x-main.rx*.75|0;x<main.x+main.rx*.75;x++){const i=y*W+x;if(pass(data[i*4])){seen[i]=1;q.push(i);}}while(q.length){const i=q.pop();if(data[i*4]===4)put(i%W,i/W|0,6);else if(data[i*4]===35)put(i%W,i/W|0,36);for(const j of[i-W,i+1,i-1])if(j>0&&!seen[j]&&pass(data[j*4])){seen[j]=1;q.push(j);}}}
  if(o.wish==='weed')fill(main.x,main.y,main.rx,main.ry,4,.3);
  const rt=(x,y,a,n,w)=>{for(let k=0;k<n;k++){a+=(hash(k,n)-.5)*.4;x+=Math.cos(a);y+=Math.sin(a)*.8+.12;for(let q=0;q<w*(1-k/n)+.7;q++)if(terr(get(x+q,y)))put(x+q,y,8);}};for(let k=0;k<8;k++)rt(tree-4+k,surf[tree]+3,.3+k*.36,34+k*7%30,3);if(BIG)for(let k=0;k<W/26;k++){const x=ri(24,W-24);if(Math.abs(x-tree)>70)rt(x,surf[x]+6,.4+R()*2.2,ri(12,38),2);}
  // 보물: 굴에서 조금 떨어진 흙 속 깊이 묻는다. 파내면 반짝이며 나타난다
  const tre=[];for(let t=0;t<900&&tre.length<(BIG?Math.min(5,Math.round(AR)+1):2);t++){const x=ri(34,W-34),y=ri(196,H-34);if([[0,0],[4,0],[-4,0],[0,4],[0,-4],[3,3],[-3,-3]].every(([a,b])=>terr(get(x+a,y+b))&&get(x+a,y+b)!==5)&&!near(x,y,3)&&tre.every(q=>Math.hypot(q[0]-x,q[1]-y)>170))tre.push([x,y]);}
  // 처음부터 땅에 있던 단단한 것(돌·얼음·유리·수정·흑요석)에 표시(128)를 해 둔다. 받치던 것이 사라지면 뭉쳐서 떨어진다.
  // 소원 방과 꺼지지 않는 불 둘레, 처음부터 떠 있게 놓은 것은 뺀다. 크레용으로 그린 것은 표시가 없어 그대로 떠 있다
  {const RIG=m=>m===2||m===6||m===23||m===36||m===38,NN=W*H,nat=new Uint8Array(NN),q=[];
   for(let i=0;i<NN;i++){const x=i%W,y=i/W|0;if(RIG(data[i*4])&&!(Math.abs(x-main.x)<main.rx+16&&Math.abs(y-main.y)<main.ry+16))nat[i]=1;}
   for(let i=0;i<NN;i++)if(data[i*4+3]&2){const x=i%W,y=i/W|0;for(let b=-9;b<=9;b++)for(let a=-11;a<=11;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H)nat[Y*W+X]=0;}}
   const sup=new Uint8Array(NN);for(let i=0;i<NN;i++){const x=i%W,y=i/W|0;if(!nat[i]&&(DENS[data[i*4]]>=255||x===0||y===0||x===W-1||y===H-1)){sup[i]=1;q.push(i);}}
   while(q.length){const i=q.pop(),x=i%W;for(const j of[i-W,i+W,x>0?i-1:-1,x<W-1?i+1:-1])if(j>=0&&j<NN&&nat[j]&&!sup[j]){sup[j]=1;q.push(j);}}
   for(let i=0;i<NN;i++)if(nat[i]&&sup[i])data[i*4+3]|=128;}
  return{tre,W,H,data,wall,surf,tree,spawn:[tree-52,surf[tree-52]-1],main:[main.x,main.y,main.rx,main.ry],pond,fos:fz,gift:g0&&[g0.x,g0.y+5],gifts:gx,top:t0&&[t0.x,floorY(t0.x,t0.y)],rooms};
}
