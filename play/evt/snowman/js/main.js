// ───────── 눈사람과 손가락 하나로 문지르기 ─────────
const $=id=>document.getElementById(id),cv=$('view');
const isS=m=>KND[m]==='s',isP=m=>KND[m]==='p',solid=m=>isS(m)||isP(m);
let gpu=GPU(cv),world,Me,cam={x:0,y:0},SC=4,DPR=1,started=false,frameN=0,PASS=6,mode='erase',booted=false;
let reg=null; // GPU에서 되읽은 눈사람 둘레의 칸들
const inp={mx:0,my:0},keys={},rubs=new Map(),sparks=[],strokes=[];
let sel=5,recent=[5,1];const found=new Set([5,1]);let mate=null;const sk=k=>!!mate&&mate.k===k; // 함께 가는 친구와 그 재주

const bugs=[]; // 지렁이와 반딧불이
const lerp=(a,b,t)=>a+(b-a)*t;

// ── 되읽은 칸 보기 ──
const cellIn=(r,x,y)=>{x=Math.floor(x)-r.x;y=Math.floor(y)-r.y;return x<0||y<0||x>=r.w||y>=r.h?16:r.d[(y*r.w+x)*4];};
const flagIn=(r,x,y)=>{x=Math.floor(x)-r.x;y=Math.floor(y)-r.y;return x<0||y<0||x>=r.w||y>=r.h?0:r.d[(y*r.w+x)*4+3];};const SHIM_=c=>c===5||c===31||c===37||c===44?5:c===3||c===21?3:c===6||c===23||c===36||c===38||c===45?6:c;let imp=null,shake=0;
const keep=slot=>(d,r)=>{const o=slot.v||(slot.v={d:new Uint8Array(d.length)});if(o.d.length!==d.length)o.d=new Uint8Array(d.length);o.d.set(d);o.n=(o.n||0)+1;o.x=r.x;o.y=r.y;o.w=r.w;o.h=r.h;};
const regS={};

// ── 눈사람 ──
function newMe(x,y){const n=[];for(let i=0;i<9;i++)n.push({x,y:y-8,px:x,py:y-8});return{x,y,vx:0,vy:0,face:1,mass:100,ground:false,run:0,blink:0,happy:0,hotv:0,sqx:1,sqy:1,g:1,nose:SAVE.wear.nose,scarf:SAVE.wear.scarf,hat:SAVE.wear.hat,fx:0,fy:0,wt:0,n};}
// 몸 크기 네 단계: 0 작은 몸(가볍다), 1 중간, 2 평소, 3 왕눈사람(눈을 잔뜩 먹었을 때. 넓게 파고 묵직하다)
const BIGM=122,MAXM=140,tier=()=>Me.mass>=BIGM?3:Me.mass>=58?2:Me.mass>=28?1:0,dims=()=>[[2,7],[3,10],[4,13],[5,16]][tier()];
const rockAt=(x,y)=>{const X=Math.floor(x),Y=Math.round(y);for(let b=1;b<=16;b++)for(let a=-5;a<=5;a++)if(cellIn(reg,X+a,Y-b)===16)return true;return false;};
const natAt=(x,y)=>{const [hw,h]=dims(),X=Math.floor(x),Y=Math.round(y);for(let b=1;b<=h;b++)for(let a=-hw;a<=hw;a++)if(isS(cellIn(reg,X+a,Y-b))&&(flagIn(reg,X+a,Y-b)&128))return true;return false;};
const fitBig=()=>{const m0=Me.mass;Me.mass=BIGM;const h_=hits(Me.x,Me.y);Me.mass=m0;return !h_;};
// 왕눈사람이 좁은 데 끼면 덧붙은 눈을 털고 평소 몸으로 돌아온다
function shedBig(){const p=Me,[hw,h]=dims();p.mass=100;p.jam=0;p.sqx=.8;p.sqy=1.15;for(const s of[-1,1])if(strokes.length<6)strokes.push({s:[p.x+s*(hw+1),p.y-h*.7,p.x+s*(hw+1),p.y-3],b:[1.6,1,5,0]});Snd.snow();tell('squeeze','좁은 곳에서는 눈을 털고 지나가요',5,9e9);}
// 지금 몸이 있는 자리의 가루는 막지 않는다. 몸에 닿은 가루는 셰이더가 털어 내는데, 되읽기는 두세 화면 늦기 때문이다
function hits(x,y){const [hw,h]=dims(),X=Math.floor(x),Y=Math.round(y),X0=Math.floor(Me.x),Y0=Math.round(Me.y);for(let b=1;b<=h;b++)for(let a=-hw;a<=hw;a++){const m=cellIn(reg,X+a,Y-b);if(isS(m)||isP(m)&&!(Math.abs(X+a-X0)<=hw&&Y-b<Y0&&Y-b>=Y0-h))return true;}return false;}
function inBed(){const [hw,h]=dims(),X=Math.floor(Me.x),Y=Math.round(Me.y);for(let b=1;b<=h;b++)for(let a=-hw;a<=hw;a++)if(cellIn(reg,X+a,Y-b)===16)return true;return false;}
// 가루가 발밑에 쌓이면 그만큼 천천히 올라선다. 떨어지는 중인 가루는 바닥으로 치지 않고(몇 화면 전과 견주어 그대로인 것만 센다),
// 천장에 머리가 닿거나 스스로 움직이지 않은 채 스무 칸을 오르면 멈춘다. 멈춘 뒤의 가루는 몸에서 털려 나간다
const PILE=20,was={d:null,x:0,y:0,n:0};
function pileUp(p,hw,h,self){if(self||p.base===undefined||p.y>p.base)p.base=p.y;const X=Math.floor(p.x),Y=Math.round(p.y);let roof=false;for(let a=-hw;a<=hw;a++)if(isS(cellIn(reg,X+a,Y-h-1)))roof=true;
  p.roof=roof;p.shed=!p.ground||roof||p.base-p.y>=PILE;if(reg.n-was.n>=3||!was.d||reg.n<was.n){if(was.d&&!p.shed&&!self&&reg.n-was.n<40){let c=0,all=0;for(let b=1;b<=h;b++)for(let a=-hw;a<=hw;a++){const x=X+a,y=Y-b,m=cellIn(reg,x,y);if(!isP(m))continue;const i=((y-was.y)*reg.w+x-was.x)*4,j=((y-reg.y)*reg.w+x-reg.x)*4;if(x>=was.x&&y>=was.y&&x<was.x+reg.w&&y<was.y+reg.h&&was.d[i]===m&&was.d[i+1]===reg.d[j+1]){all++;if(b<3)c++;}}if(c>=(hw*2+1)*1.3||all>=(hw*2+1)*h*.2)p.y-=1;}
    if(!was.d||was.d.length!==reg.d.length)was.d=new Uint8Array(reg.d.length);was.d.set(reg.d);was.x=reg.x;was.y=reg.y;was.n=reg.n;}}
function stepMe(){const p=Me;reg=regS.v;if(!reg)return;let [hw,h]=dims();if(p.x-reg.x<10||reg.x+reg.w-p.x<10||p.y-reg.y<h+8||reg.y+reg.h-p.y<8)if(p.y>70)return; // 되읽기가 아직 못 따라왔으면 잠깐 기다린다

  const L=keys.KeyA||keys.ArrowLeft,R=keys.KeyD||keys.ArrowRight,U=keys.KeyW||keys.ArrowUp||keys.Space||inp.my<-.42,D=keys.KeyS||keys.ArrowDown||inp.my>.6;
  const mx=(R?1:0)-(L?1:0)||(Math.abs(inp.mx)>.22?clamp(inp.mx*1.25,-1,1):0),dir=Math.sign(mx);
  // 몸 위로 무엇이 쏟아져도 떠오르지 않는다. 가루는 털어 내고, 굳은 것에 끼면 한두 칸 비켜서거나 몸 둘레만 비운다.
  // (예전에는 위로 밀어 올려서, 머리 위에 계속 뿌리면 하늘까지 올라갔다)
  if(p.bonk>0)p.bonk--;
  if(hits(p.x,p.y)){if(!(p.bonk>0)&&natAt(p.x,p.y)){p.sqx=1.3;p.sqy=.7;p.happy=0;p.blink=14;Snd.land(2.2);} /* 떨어진 덩어리에 머리를 콩 */p.bonk=50;if(tier()===3&&(p.jam=(p.jam||0)+1)>14)shedBig();[hw,h]=dims();let ok=0;const bed=inBed();for(let u=1;u<=(bed?7:2);u++)if(!hits(p.x,p.y-u)){p.y-=u;ok=1;break;}if(!ok)for(let u=1;u<5&&!ok;u++)for(const s of[1,-1])if(!hits(p.x+u*s,p.y)){p.x+=u*s;ok=1;break;}if(!ok){if(bed)p.y-=1;else strokes.push({s:[p.x+.5,p.y-h+hw,p.x+.5,p.y-hw],b:[hw+2,0,0,0]});}}else if(p.jam>0)p.jam--;
  pileUp(p,hw,h,mx||U);
  const mid=cellIn(reg,p.x,p.y-h/2),wet=mid===4||mid===22||mid===35,climb=[2,6,10].some(q=>{const c=cellIn(reg,p.x,p.y-q);return c===14||c===42||c===47;});
  if(p.ouch>0)p.ouch--;else if(mid===35||cellIn(reg,p.x,p.y-1)===35){p.ouch=45;p.vy=-2.8;p.vx=-p.face*1.3;p.soot=Math.max(p.soot||0,170);p.happy=0;Snd.sizzle(true);if(strokes.length<6)strokes.push({s:[p.x,p.y-3,p.x,p.y-3],b:[2.2,1,11,0]});tell('hot','앗, 뜨거! 용암은 멀리서 구경해요',35,9e9);}
  if(wet&&!p.wet&&p.vy>.7){Snd.splash(Math.min(1.3,p.vy/2));imp=[p.x,p.y-h*.4,13,Math.min(420,p.vy*150)];}else if(wet&&Math.abs(p.vx)>.5&&frameN%5===0)imp=[p.x+p.face*3,p.y-h*.5,8,60];p.wet=wet;
  const fl_=cellIn(reg,p.x,p.y+.5),ice=fl_===6||fl_===36,ac=p.ground?(ice?.04:.17):.11,top=wet?(sk('fish')?2.1:1):!p.ground&&sk('tiger')?2.1:1.4;
  if(mx){p.vx+=clamp(mx*top-p.vx,-ac,ac);p.face=dir;}else p.vx*=p.ground?(ice?.985:.72):.92;
  const tr=tier(); // 작을수록 가볍다: 더 높이 날고 천천히 내려오며, 피어오르는 김에 실려 떠오른다
  if(U){if(p.ground){p.vy=(sk('rabbit')?-3.1:-2.45)+(tr===3?.2:0);p.sqx=.8;p.sqy=1.22;Snd.jump();}else{const cap=wet?(sk('fish')?-2.2:-1.4):(sk('tiger')?-1.9:-1.25)+[-.5,-.22,0,.27][tr];if(p.vy>cap)p.vy=Math.max(p.vy-(wet?.2:[.31,.29,.27,.22][tr]),cap);p.flap=6;if(!wet)Snd.flap();}}
  if(!wet&&tr<2&&p.stm>=3){p.vy-=(tr?.14:.24)*Math.min(1,p.stm/9);if(p.vy<-.3&&!p.ground){p.ride=(p.ride||0)+1;if(p.ride===40){mark('ride');tell('ride','작은 몸은 김을 타고 둥실 떠올라요',11,9e9);}}}
  p.vy+=wet?(D?.12:.03):climb&&!U?0:[.1,.12,.135,.15][tr];if(wet)p.vy*=.92;if(wet&&sk('boat')&&!D)p.vy-=.24;if(sk('fairy')&&!D&&p.vy>1.15)p.vy=1.15;if(climb&&!U)p.vy=D?1:p.vy*.5;p.vy=clamp(p.vy,-4.4,U&&p.vy<1.2?1:3.6);if(p.flap>0)p.flap--;
  let sg=Math.sign(p.vx),stuck=false;p.fx+=Math.abs(p.vx);
  while(p.fx>=1){p.fx-=1;if(!hits(p.x+sg,p.y)){p.x+=sg;if(p.ground&&!hits(p.x,p.y+1))for(let d=1;d<=3;d++)if(hits(p.x,p.y+d+1)){p.y+=d;break;}}
    else{let ok=0;for(let u=1;u<=(p.ground||wet?4:1);u++)if(!hits(p.x+sg,p.y-u)&&!hits(p.x,p.y-u)){p.x+=sg;p.y-=u;ok=1;break;}if(!ok){p.vx=0;p.fx=0;stuck=true;break;}}p.run+=.5;if(p.ground&&(p.run*2|0)%9===0)Snd.step(SHIM_(cellIn(reg,p.x,p.y+.5)));}
  // 벽을 계속 밀면 저절로 기어오른다
  if(dir&&tr===3&&(stuck||hits(p.x+dir,p.y))&&rockAt(p.x+dir,p.y)){if((p.jam=(p.jam||0)+1)>40)shedBig();}
  if(dir&&(stuck||hits(p.x+dir,p.y))){p.wt++;if(p.wt>5&&!U){p.vy=Math.min(p.vy,-.85);if(frameN%7===0)spark(p.x+dir*5,p.y-4,0,-.1,5,16);}}else p.wt=0;
  const sv=Math.sign(p.vy);p.fy+=Math.abs(p.vy);if(sv!==p.lsv){p.fy=Math.min(p.fy,.99);p.lsv=sv;}let land=0;
  while(p.fy>=1){p.fy-=1;if(!hits(p.x,p.y+sv))p.y+=sv;else{if(sv>0)land=p.vy;p.vy=0;p.fy=0;break;}}
  p.ground=hits(p.x,p.y+1);const und=land>.5?[0,-hw,hw].map(a=>cellIn(reg,p.x+a,p.y+1)):[];
  if(und.includes(48)&&land>1){p.vy=-clamp(land*.88+(U?1:0),1.2,4.3);p.ground=false;p.sqx=1.28;p.sqy=.74;p.happy=Math.max(p.happy,40);Snd.boing();mark('bounce');} // 젤리 위에서는 떨어진 만큼 되튄다
  else if(land>.9){p.sqx=1+land*.09;p.sqy=1-land*.09;Snd.land(tr===3?land*1.6:land);Snd.alight();if(tr===3&&land>1.5)shake=Math.max(shake,Math.min(4,land));if(und.includes(46))Snd.bell(p.y);}
  p.sqx+=(1-p.sqx)*.2;p.sqy+=(1-p.sqy)*.2;p.tilt=clamp(p.vx*.07,-.13,.13);p.x=clamp(p.x,16,world.W-17);p.y=clamp(p.y,-60,world.H-14);
  if(p.blink>0)p.blink--;else if(Math.random()<.005)p.blink=8;if(p.happy>0)p.happy--;
  // 불 가까이에선 작아지고, 눈에 닿으면 커진다. 아무리 작아져도 끝나지 않는다
  if(frameN%4===0){let hot=0,sn=0,bm=0,zp=0,ww=0,stm=0;for(let b=-2;b<=h+8;b+=1)for(let a=-14;a<=14;a++){const m=cellIn(reg,p.x+a,p.y-b);if(m===32)bm++;if(m===7||m===9||m===35)hot+=(m===35?1.6:1)/(1+Math.max(0,Math.abs(a)-hw)*.25);if(Math.abs(a)<=hw+1&&b<=h&&(flagIn(reg,p.x+a,p.y-b)&4))zp++;if((m===5||m===31)&&Math.abs(a)<=hw+2&&b>=-2&&b<=h+1)sn++;if(m===11&&Math.abs(a)<=hw+2&&b>=-4&&b<=h)stm++;if(m===4&&Math.abs(a)<=hw&&b>=1&&b<=h&&(flagIn(reg,p.x+a,p.y-b)&16))ww++;}
    {let d=1,m=0;for(;d<=18;d++){m=cellIn(reg,p.x,p.y+d);if(m!==0&&m!==11)break;}if(m===4&&(flagIn(reg,p.x,p.y+d)&16))stm+=4;} /* 온천 위에서는 김이 받쳐 준다 */
    p.stm=stm;if(ww>3){once('warm');tell('warm','따뜻한 물이에요. 오래 담그면 몸이 녹아요',4,9e9);}
    const v=sk('fairy')?0:Math.min(1.4,hot*.05+Math.min(.13,ww*.012)); /* 찬물은 괜찮다. 데워진 물에서는 불보다 훨씬 천천히 녹는다 */if(bm>5&&!(p.soot>150)){p.soot=240;p.happy=0;p.vy=-2.2;p.vx-=p.face*1.8;shake=5;}if(zp>0&&!(p.zap>40)){p.zap=90;p.vy=Math.min(p.vy,-1.5);Snd.zap();}p.hotv+=(Math.min(1,v)-p.hotv)*.15;p.mass=Math.max(12,p.mass-v);p.eat=0;if(sn&&p.mass<MAXM&&!v){let nm=p.mass<100?Math.min(100,p.mass+Math.min(1.6,sn*.25)):Math.min(MAXM,p.mass+Math.min(.14,sn*.02));if(p.mass<BIGM&&nm>=BIGM){if(fitBig()){Snd.grow();once('giant');tell('giant','눈을 잔뜩 먹어서 왕눈사람이 됐어요',5,9e9);p.sqx=1.25;p.sqy=.8;p.happy=Math.max(p.happy,50);}else nm=BIGM-.1;}p.eat=p.mass<100?.05:.1;p.mass=nm;if(nm<BIGM)Snd.snow(nm>=100);}}
  if(p.soot>0){p.soot--;if(p.soot===60)p.happy=90;}if(p.zap>0)p.zap--;
  const n=p.n;n[0].x=p.x-p.face*2;n[0].y=p.y-h*.52;for(let i=1;i<n.length;i++){const a=n[i],vx=(a.x-a.px)*.9,vy=(a.y-a.py)*.9;a.px=a.x;a.py=a.y;a.x+=vx-p.face*.045+(p.zap>0?(Math.random()-.5)*1.6:0)+Math.sin(time*5+i*.8)*.05-p.vx*.02;a.y+=vy+.035-(p.flap>0?Math.sin(time*42+i)*.55:0);}
  for(let it=0;it<3;it++)for(let i=1;i<n.length;i++){const a=n[i-1],b=n[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,q=(d-1.45)/d;b.x-=dx*q*(i===1?1:.5);b.y-=dy*q*(i===1?1:.5);if(i>1){a.x+=dx*q*.5;a.y+=dy*q*.5;}}}
function spark(x,y,vx,vy,c,t=40,g=.05){if(sparks.length<160)sparks.push({x,y,vx,vy,c,t,g});}

// ── 문지르기: 재료에서 시작하면 지우기, 빈 곳에서 시작하면 그리기 ──
const toW=(x,y)=>[cam.x+x*DPR/SC,cam.y+y*DPR/SC];
// 병과 크레용이 한 번에 닿는 너비. 재료마다 조금씩 다르다
const brushR=er=>(er?(sk('jelly')?11:6.5)*[.62,.8,1,1.3][tier()]:sel===22||sel===4||sel===35?3.4:sel===40?6.2:4.2);
function rubDown(e){const [wx,wy]=toW(e.clientX,e.clientY),r={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,lx:wx,ly:wy,t:performance.now(),ts:e.timeStamp,m:null,n:0};
  r.fr=TAP().find(f=>f.x!==undefined&&Math.abs(wx-f.x)<(f.w||15)&&wy<f.y+4&&wy>f.y-f.h-8);
  demo=0;document.querySelectorAll('.nudge').forEach(q=>q.classList.remove('nudge'));r.m=e.button===2?'erase':mode;rubs.set(e.pointerId,r);
  gpu.request(wx-2,wy-2,5,5,d=>{const c={};for(let i=0;i<25;i++)c[d[i*4]]=(c[d[i*4]]||0)+1;const top=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0];r.at=top;if(!r.fr)wrongTool(r.m,top);if(r.m==='erase')for(const k in c)if(c[k]>3)discover(+k);});}
function rubStep(){for(const [id,r] of rubs){const [wx,wy]=toW(r.x,r.y);if(r.fr&&Math.hypot(r.x-r.sx,r.y-r.sy)<12){r.lx=wx;r.ly=wy;continue;}r.fr=null;if(!r.m)continue;const er=r.m==='erase';if(!er&&KND[sel]==='x'){if(r.n%26===0)addBug(sel,wx,wy);r.n++;r.lx=wx;r.ly=wy;continue;}
    strokes.push({s:[r.lx,r.ly,wx,wy],b:er?[brushR(1),0,0,0]:[brushR(0),1,sel,0]});r.lx=wx;r.ly=wy;r.n++;
    if(er){if(r.n%5===0)gpu.request(wx-5,wy-5,11,11,d=>{const k={};for(let i=0;i<121;i++)k[d[i*4]]=(k[d[i*4]]||0)+1;for(const m in k)if(k[m]>=8)discover(+m);onDig(k,r.x,r.y);if(121-(k[0]||0)-(k[16]||0)>10)Snd.erase(k[2]>30);});}
    else Snd.draw(sel);}}
function rubUp(e){const r=rubs.get(e.pointerId);if(!r)return;if(r.fr)(r.fr.tap||talk)(r.fr);rubs.delete(e.pointerId);if(r.m==='draw')hintDone('draw');if(r.m==='erase')hintDone('erase');pickAt(e,r);}
let drag=null;
addEventListener('pointerdown',e=>{const b=e.target.closest?.('.cr[data-i]');if(!b)return;e.preventDefault();drag={i:+b.dataset.i,id:e.pointerId,x:e.clientX,y:e.clientY,g:null};});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.g&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>11){drag.g=document.createElement('div');drag.g.className='ghost';drag.g.innerHTML=crayonSVG(drag.i);document.body.append(drag.g);for(const q of $('boxg').querySelectorAll('.cr'))q.classList.toggle('nox',SAVE.no.includes(pairKey(drag.i,+q.dataset.i))&&!findRec(drag.i,+q.dataset.i));}if(drag.g){drag.g.style.transform=`translate(${e.clientX-28}px,${e.clientY-34}px)`;document.querySelectorAll('.cr.to').forEach(q=>q.classList.remove('to'));const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cr[data-i]');if(t&&+t.dataset.i!==drag.i)t.classList.add('to');}});
const dragEnd=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;document.querySelectorAll('.nox').forEach(q=>q.classList.remove('nox'));if(d.g){boxAt=performance.now();d.g.remove();document.querySelectorAll('.cr.to').forEach(q=>q.classList.remove('to'));const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cr[data-i]');if(t)mix(d.i,+t.dataset.i);}else if(e.type==='pointerup'){Snd.ui();pickCrayon(d.i);if(!$('box').hidden){$('box').hidden=true;}}};addEventListener('pointerup',dragEnd);addEventListener('pointercancel',dragEnd);
function setMode(m){mode=m;$('hud').dataset.m=m;for(const [k,v] of[['jar','erase'],['cry','draw']]){const b=$(k);if(b){b.classList.toggle('on',m===v);b.setAttribute('aria-pressed',m===v);}}}
// 도구와 자리가 안 맞으면 어느 단추를 눌러야 하는지 알려 준다
// 도구를 헷갈렸을 때의 도움말은 첫 밤에 세 번까지, 첫 별을 얻은 뒤에는 한 번도 못 본 것만 한 번 나온다
let wrongAt=-9e9;function wrongTool(m,top){const hard=isS(top)||isP(top)||KND[top]==='v',t=performance.now(),dr=m==='draw';if(t-wrongAt<7000||!(dr&&hard&&top!==16||m==='erase'&&top===0))return;
  const T=SAVE.tips||(SAVE.tips=SAVE.stars?[3,3]:[0,0]),i=dr?1:0;wrongAt=t;if(T[i]<(SAVE.stars?1:3)){T[i]++;save();toast(dr?'크레용은 빈 곳에 그려져요. 파려면 병을 눌러요':'여기는 비어 있어요. 크레용을 누르고 그려 보세요');nudgeEl($(dr?'jar':'cry'));}else if(dr)nudgeEl($('jar'));}

// ── 친구들 ──
// FR: 이번 밤의 소원 친구, TOP_: 트리 곁에 모인 친구, mate: 함께 다니는 친구, EX: 선물과 팽이
let FR=[],TOP_=[],EX=[],night=null,done_=false,piece=null,flagY=0;
const TAP=()=>[...FR,...EX,...(mate?[mate]:[]),...TOP_];
const blip=P=>{if(!Vox.ready())Snd.talk(P.v);}; // 말소리를 껐을 때만 짧은 소리로 대신한다
const fosPic={},portrait=k=>SPR_SRC[k]||(k.startsWith('fos_')?fosPic[k]||(fosPic[k]=(m=>mkC(m.W,m.H,g=>{for(let y=0;y<m.H;y++)for(let x=0;x<m.W;x++){const i=y*m.W+x,b=m.b[i];if(b||m.s[i]){g.fillStyle=b?(!m.b[i+1]||!m.b[i+m.W]?'#6fb0bd':'#c9f1f1'):'rgba(70,175,195,.4)';g.fillRect(x,y,1,1);}}}).toDataURL())(fosMap(k.slice(4)))):'');
function talk(f){const P=palOf(f.k);blip(P);hintDone('talk');if(f.last){FR[0].met=1;if(!done_)$('home').hidden=true;say('친구들',f.ok?LAST.done[1]:LAST.say,f.ok?'':LAST.hint,'rabbit',null,f);wishBar();return;}if(f.ok){say(P.name,P.done[0],'',f.k,null,f);return;}const first=!f.met,rest=f.rest;f.met=1;f.rest=null;if(first){if(!done_)$('home').hidden=true;helpT=0;Snd.setStage(1);}say(P.name,rest||(first?[...P.hi,P.say]:P.say),P.hint,f.k,null,f);wishBar();}
// 소원이 얼마나 이루어졌는지 센다. 방을 되읽은 칸 r에서만 본다
const cnt=(r,...ms)=>{let c=0;for(let i=0;i<r.d.length;i+=4)if(ms.includes(r.d[i]))c++;return c;};
const MADE=new Set(REC.map(r=>r.o).filter(inGrid)),FOOD=[...MADE,5];
const COUNT=new Set(['snow','pool','flower','fairy','light','tree','weed','grass','frost','lantern','crystal']); // 만난 뒤에 달라진 만큼만 센다. 이미 차 있던 것은 소원으로 치지 않는다
const WISH={
 tree:(f,r)=>f.val=cnt(r,42), weed:(f,r)=>f.val=cnt(r,47), grass:(f,r)=>f.val=cnt(r,49), frost:(f,r)=>f.val=cnt(r,44), lantern:(f,r)=>{let c=0;const n=clamp((f.y-f.h-4-r.y)|0,0,r.h)*r.w*4;for(let i=0;i<n;i+=4)if(r.d[i]===45)c++;f.val=c;}, // 등대: 배의 돛대보다 높이 단 등불만 센다
 crystal:(f,r)=>f.val=cnt(r,38),
 rainbow:(f,r)=>f.val=(f.val||0)+Math.min(40,cnt(r,40)), bounce:f=>f.val=f.bn||0, bell:f=>f.val=f.bn||0,
 snow:(f,r)=>f.val=cnt(r,5,31), pool:(f,r)=>f.val=cnt(r,4), flower:(f,r)=>f.val=cnt(r,15), fairy:(f,r)=>f.val=cnt(r,31),
 steam:(f,r)=>f.val=(f.val||0)+Math.min(130,cnt(r,11)), boom:(f,r)=>f.val=(f.val||0)+Math.min(50,cnt(r,32)),
 light:(f,r)=>{let c=0;for(let i=0;i<r.d.length;i+=4){const m=r.d[i];if(m===19||m===7||m===31||m===38||m===40)c+=.5;else if(m===45)c+=2;else if(m===35)c+=.8;else if(m===30&&r.d[i+1]>=200)c+=1;else if(m===27&&r.d[i+2]>60)c+=2;else if(m===9||m===28&&0)c+=.7;}f.val=c;},
 raise:f=>f.val=clamp((f.y0-f.y)/(f.y0-flagY),0,1),
 rain:(f,r)=>{let c=0;for(let y=f.y-f.h-27|0;y<f.y-f.h-1;y++)for(let x=f.x-15|0;x<f.x+15;x++){const m=cellIn(r,x,y);if([3,4,5,17,19,22,28,31,37,41].includes(m))c++;}f.val=(f.val||0)+Math.min(14,c);},
 feed:(f,r)=>{f.ate||(f.ate=[]);const c={};for(let y=f.y-f.h-3|0;y<f.y+1;y++)for(let x=f.x-15|0;x<f.x+15;x++){const m=cellIn(r,x,y);if(MADE.has(m))c[m]=(c[m]||0)+1;}
  for(const m in c)if(c[m]>9){strokes.push({s:[f.x-9,f.y-f.h*.5,f.x+9,f.y-f.h*.5],b:[13,0,0,0]});f.gulp=30;Snd.boing();if(!f.ate.includes(+m)){f.ate.push(+m);Snd.pick();if(f.ate.length<3)toast(`꿀꺽! ${MNAME[m]} 맛. 앞으로 ${3-f.ate.length}가지 더!`,+m);}else toast('그 맛은 이미 먹었다. 꾸울렁.');break;}f.val=f.ate.length;}};
function mkFriend(k,o){const P=o&&(o.calm||o.last)?PAL[k]:palOf(k);return Object.assign({k,h:P.h,wish:P.wish,m:P.m,goal:P.goal,p:0,val:0,dir:nat(k),vy:0},o);}
// 밤이 막히는 일이 없게: 만난 지 1분 반이 지나면 소원이 조금씩 쉬워진다
const ease=f=>f.mt>5400?Math.max(.25,1-(f.mt-5400)/9000):1;
function stepWish(f){const [rx,ry,ra,rb]=world.main;if(f.x===undefined){f.x=rx+(f.off||0);f.y=ry+rb*.55;}
  if(!gpu.has(rx-ra-2,ry-rb-3,ra*2+4,rb*2+7))return; // 멀리 있는 친구는 멈춰 기다린다
  const ev=f.wish==='boom'?6:14;if(frameN%ev===0)gpu.request(rx-ra-2,ry-rb-3,ra*2+4,rb*2+7,keep(f.reg||(f.reg={})));const r=f.reg?.v;if(!r)return;
  if(frameN%ev===(5%ev)&&!f.ok&&(f.met||f.wish==='raise'&&!f.last)){WISH[f.wish](f,r);if(COUNT.has(f.wish)){if(f.base===undefined)f.base=f.val;f.val=Math.max(0,f.val-f.base)*(f.base>f.goal*.3?2:1);}}
  if(frameN%14===5){let z=0;for(let i=3;i<r.d.length;i+=4)if(r.d[i]&4)z++;if(z>6&&!(f.zap>0)&&f.k!=='cat'){f.zap=80;Snd.zap();}}if(f.zap>0)f.zap--;if(f.gulp>0)f.gulp--;
  if(!f.ok){const G=f.goal*ease(f);f.p=lerp(f.p,Math.min(1,(f.val||0)/G),.06);if((f.val||0)>=G*(f.wish==='raise'?.98:1)&&f.p>.92&&f.met)grant(f);}if(f.joy>0)f.joy--;
  if(!f.last&&PAL[f.k].act!=='swim'&&(PAL[f.k].act!=='sleep'||f.ok)&&Math.abs(Me.x-f.x)>18&&Math.abs(Me.x-f.x)<130)f.dir=Me.x>f.x?1:-1; // 눈사람 쪽을 바라본다
  if(PAL[f.k].act==='swim'){let top=0,bot=ry;for(let y=ry-rb+2;y<ry+rb;y++)if(cellIn(r,rx,y)===4&&cellIn(r,rx,y+2)===4){top=y;break;}while(bot<ry+rb&&!solid(cellIn(r,rx,bot)))bot++;f.wet=top&&bot-top>7;const ty=f.wet?Math.max(top+11,(top+bot)/2+6):bot+1;f.y+=clamp(ty-f.y,-.35,.5);if(f.wet){const o=f.x;f.x=rx+Math.sin(time*.6)*ra*.45;f.dir=f.x>o?1:-1;}}
  else if(f.k==='boat'&&!f.last&&f.wish==='raise'){let s=0,n=0;for(const a of[-14,-7,0,7,14]){let y=ry-rb+2;while(y<ry+rb&&!(solid(cellIn(r,f.x+a,y))||[4,22].includes(cellIn(r,f.x+a,y))&&[4,22].includes(cellIn(r,f.x+a,y+1))||cellIn(r,f.x+a,y)===16))y++;s+=y;n++;}s=s/n+2;f.y+=clamp(s-f.y,-.35,.6);if(f.y0===undefined&&Math.abs(s-f.y)<.7){f.y0=f.y;flagY=f.y-24;}f.val=f.y0===undefined?0:f.val;}
  else settle(f,r);}
// 발밑이 차오르면 올라서되 방 높이까지만. 파묻히면 몸을 털어 자리를 만든다
function settle(f,r){const s=y=>[-4,0,4].filter(a=>solid(cellIn(r,f.x+a,y))||cellIn(r,f.x+a,y)===16).length>=2,cap=world.main[1]-world.main[3]*.2;if(s(f.y-1)){if(f.y>cap)f.y-=.6;}else if(!s(f.y)){f.vy=Math.min(2.5,f.vy+.1);f.y+=f.vy;}else f.vy=0;if(f.y<cap-1)f.y+=.8;
  if(frameN%18===3){let c=0,n=0;for(let y=f.y-f.h+3;y<f.y-4;y+=2)for(let x=f.x-6;x<=f.x+6;x+=2){n++;const m=cellIn(r,x,y);if(m!==16&&solid(m))c++;}if(c>n*.4){strokes.push({s:[f.x,f.y-f.h+6,f.x,f.y-8],b:[8,0,0,0]});f.joy=Math.max(f.joy||0,24);for(let k=0;k<8;k++)spark(f.x,f.y-f.h*.7,(Math.random()-.5)*2.4,-Math.random()*1.8,5,30,.06);}}}
function grant(f){f.ok=1;f.p=1;f.joy=280;Snd.joy();Snd.setStage(2);if(f.last){for(const q of FR)if(q.x!==undefined)joy(q.x,q.y-q.h*.7,q.k,.3);}else joy(f.x,f.y-f.h*.6,f.k);Me.happy=170;done_=true;hi=99;showHint();shotAt=frameN+50;
  if(f.last){FR.forEach(q=>q.joy=400);say('친구들',LAST.done,'','rabbit',()=>{homeBtn('봄이 와요');},f);return;}
  const P=palOf(f.k);say(P.name,P.done,'',f.k,()=>{piece={x:f.x,y:f.y-f.h-6,t:0};Snd.star();},f);wishBar();}
// 소원을 다 못 이뤄도 별 조각은 받는다
function kind(f){grant(f);if(!sayEnd)return;sayQ.unshift(say.now);say.now='';sayQ.unshift('괜찮아! 같이 놀아 줘서 정말 고마워.');sayNext();}
function homeBtn(t){const b=$('home');b.textContent=t;b.className='gold';b.hidden=false;clearTimeout(homeBtn.t);homeBtn.t=setTimeout(()=>b.classList.add('sm'),11000);} // 더 놀고 싶으면 조금 뒤 작아져 비켜 준다
// 별 조각: 친구에게서 떠올라 눈사람에게 왔다가 트리로 날아간다
function stepPiece(){if(!piece)return;const p=piece;p.t++;if(p.t<70){p.y-=.25;}else if(p.t<130){p.x=lerp(p.x,Me.x,.08);p.y=lerp(p.y,Me.y-26,.08);}else{p.y-=(p.t-130)*.12;p.x+=(world.tree-p.x)*.02;}if(p.t%2===0)spark(p.x+(Math.random()-.5)*5,p.y,0,.15,18,26,.01);
  if(p.t>230){piece=null;finishWish();}}
function finishWish(){if(!night.free&&SAVE.stars===night.n){SAVE.stars++;giveOrn('piece',night.n);giveOrn(night.pal);const k=night.pal;if(!SAVE.pals.includes(k))SAVE.pals.push(k);}if(night.free&&!night.paid){night.paid=1;if(night.orn)giveOrn(night.orn.k,night.orn.v);SAVE.free++;}
  save();hud();homeBtn('나무에 달러 가기');const o=night.orn;toast(night.free?o?`장식을 받았어요: ${ornName(o.k,o.v)}`:'소원을 들어줬어요!':`${STARN[night.n]}과 ${ORN[night.pal]} 장식을 받았어요`,0,5200);}
// ── 소원 막대와 단계별 도움 ──
function wishBar(){const f=FR[0],B=$('wish');if(!f||f.ok||!started){B.hidden=true;B.dataset.k='';return;}B.hidden=!$('say').hidden;if(f.met){if(B.dataset.k!==f.k+'1'){B.dataset.k=f.k+'1';B.innerHTML=`<img src="${portrait(f.last?'rabbit':f.k)}" alt=""><span class="mi">${iconSVG(f.m)}</span><i><b></b></i>`;}B.querySelector('b').style.width=Math.round(Math.min(1,f.p)*100)+'%';}else if(B.dataset.k!==f.k+'0'){B.dataset.k=f.k+'0';B.innerHTML=`<img src="${starURL()}" alt=""><em>별을 찾아요</em>`;}}
let helpT=0,helpP=0,demo=0;
// 길잡이 별은 처음부터 보여 주지 않는다. 한자리에 40초 머물렀을 때, 2분 반이 지났을 때, 아이가 불렀을 때만 잠깐 나온다
let guideT=0,stay=0,sx0=0,sy0=0;
function lookout(f,dd){if(guideT>0)guideT--;if(Math.hypot(Me.x-sx0,Me.y-sy0)>70){sx0=Me.x;sy0=Me.y;stay=0;}else if(!rubs.size)stay++;
  const show=n=>{guideT=n;stay=0;Snd.chime(90);};if(stay>=2400)show(480);else if(f.wt===9000||f.wt>9000&&f.wt%2700===0)show(600);
  // 가까워지면 별빛 부스러기가 친구 쪽으로 흘러간다
  const [mx,my]=world.main,d=Math.hypot(mx-Me.x,my-Me.y);if(d<190&&d>50&&frameN%50===0&&reg){const u=(mx-Me.x)/d,v=(my-Me.y)/d;for(let i=0;i<3;i++)spark(Me.x+u*(16+i*5)+(Math.random()-.5)*8,Me.y-8+v*(16+i*5)+(Math.random()-.5)*8,u*.42,v*.42,18,44,0);}}
function stepHelp(){const f=FR[0];if(!f||f.ok||!started)return;const dd=f.x===undefined?999:Math.hypot(f.x-Me.x,f.y-Me.y);if(f.met){f.mt=(f.mt||0)+(dd<150?1:.4);if(f.mt>14400){kind(f);return;}}else{f.wt=(f.wt||0)+1;lookout(f,dd);if(dd<42&&$('say').hidden&&f.reg?.v)talk(f);else if(f.wt===18000)homeBtn('친구에게 바로 가기');}if(frameN%30===0)wishBar();helpT++;if(f.p>helpP+.08){helpP=f.p;helpT=0;demo=0;}const by=mate?PAL[mate.k].name:PAL[f.k].name,who=mate?mate.k:f.k,free=$('say').hidden&&!rubs.size;
  if(!f.met){if(f.wt===7800&&free&&mate)mateTalk(1);return;}const h=HELP[f.wish],near=Math.hypot(f.x-Me.x,f.y-Me.y)<130;if(!near)return;
  if((night.n===0&&!night.free&&helpT===150)||helpT===5200){demo=1;nudge(h[1]);}if(helpT===2700&&free){say(f.last?'친구들':by,h[0],'',f.last?'rabbit':who,null,mate?null:f);nudge(h[1]);}if(helpT===5200&&free)say(f.last?'친구들':by,'이렇게 해 볼까? 손가락을 따라 해 봐!','',f.last?'rabbit':who);}
function nudgeEl(b){document.querySelectorAll('.nudge').forEach(q=>q.classList.remove('nudge'));b?.classList.add('nudge');}
function nudge(m){nudgeEl($(m<0?'jar':'cry'));}
function drawDemo(){const f=FR[0];if(!demo||!f||f.ok||rubs.size||f.x===undefined)return;const M=world.main,q=(DEMO[f.wish]||((x,y,a,b)=>[x-24,y-2,x+24,y-2]))(...M),t=(time%2.4)/2.4,k=t<.7?t/.7:1,z=(1-Math.cos(k*6.283))/2,al=t<.7?1:Math.max(0,1-(t-.7)*5);if(al<=0)return;const x=q[0]+(q[2]-q[0])*z,y=q[1]+(q[3]-q[1])*z,m=HELP[f.wish][1];for(let i=0;i<7;i++)if(m>0)gpu.sprite(TX['c'+Math.min(15,m)]||TX.c5,X(x-(i-3)*2.2+Math.sin(i*4)*2),Y(y+Math.cos(i*7)*1.6),SC*1.6,SC*1.6);gpu.sprite(TX.hand,X(x+3),Y(y+15),15*SC,15*SC);}
// 함께 가는 친구: 눈사람 뒤를 졸졸 따라다닌다
function stepMate(){if(!mate)return;const f=mate,tx=Me.x-Me.face*17,ty=Me.y-(Me.ground?0:3);f.x+=(tx-f.x)*.09;f.y+=(ty-f.y)*.12;if(Math.hypot(tx-f.x,ty-f.y)>120){f.x=tx;f.y=ty;}if(Math.abs(Me.vx)>.2)f.dir=Me.face;if(f.joy>0)f.joy--;
  if(sk('deer')&&Me.ground&&Math.abs(Me.vx)>.5&&frameN%11===0)strokes.push({s:[Me.x-Me.face*6,Me.y-1,Me.x-Me.face*6,Me.y-1],b:[1.3,1,15,0]});
  if(sk('mint')&&Me.flap>0&&!Me.wet&&frameN%9===0)strokes.push({s:[Me.x,Me.y+4,Me.x,Me.y+5],b:[1.8,1,5,0]});}
function mateTalk(dir){const f=mate,P=PAL[f.k];f.joy=50;blip(P);f.i=(f.i||0)+1;const q=FR.find(z=>!z.ok);if(q&&(dir===1||f.i%2)){const dx=q.x!==undefined?q.x-Me.x:world.main[0]-Me.x,dy=world.main[1]-Me.y,d=Math.abs(dx)>Math.abs(dy)*1.2?(dx>0?'오른쪽':'왼쪽'):(dy>0?'아래쪽':'위쪽');if(Math.hypot(dx,dy)>70){say(P.name,TT(`{아}, ${d}에서 별 냄새가 나!`),'',f.k);return;}}say(P.name,P.tip[(f.i>>1)%P.tip.length],'',f.k);}
// 선물 상자와 팽이
function stepExtra(){for(let i=EX.length-1;i>=0;i--){const e=EX[i];
  if(e.kind==='gift'&&!e.open&&Math.abs(e.x-Me.x)<11&&Math.abs(e.y-Me.y)<13)openGift(e);if(e.open>0&&--e.open===0){EX.splice(i,1);continue;}
  if(e.kind==='top'){if(!e.spin&&!e.rest&&Math.abs(e.x-Me.x)<10&&Math.abs(e.y-Me.y)<12)spinTop(e);if(e.rest>0)e.rest--;if(e.spin>0){e.spin--;e.y+=.62;e.x+=Math.sin(e.spin*.09)*.35;e.y=Math.min(e.y,world.H-30);strokes.push({s:[e.x,e.y-6,e.x,e.y],b:[8.5,0,0,0]});if(e.spin%3===0)spark(e.x,e.y,(Math.random()-.5)*2.4,-1.2,1,24);if(e.spin%8===0)Snd.erase(1);if(!e.spin){e.rest=90;e.vy=0;if(e.reg)e.reg.v=null;}}else topFall(e);}}}
function openGift(e){if(e.open)return;e.open=60;mark('gift');Snd.note();joy(e.x,e.y-8,'gift');Me.happy=140;const g=night.free?null:night.gift;let got=g;if(e.more)got=null;else if(!g||SAVE.parts.includes(g[1])){got=[...NIGHTS.map(n=>n.gift),...MOREGIFT].find(q=>!SAVE.parts.includes(q[1]));}
  if(got){SAVE.parts.push(got[1]);SAVE.wear[got[0]]=got[1];Me[got[0]]=got[1];save();bookNew=true;toast(`선물이다! ${PARTS[got[0]][got[1]]}`,0,4200);}else{const m=e.more?[19,17,13,31,37,41,38,19][(e.x+e.y)%8]:19;if(e.more)discover(m,1);else for(const m of[19,28,31])discover(m,1);strokes.push({s:[e.x-6,e.y-10,e.x+6,e.y-10],b:[5,1,m,0]});toast(`선물이다! ${MNAME[m]} 한 줌이 와르르`,m,3600);}}
// 팽이는 돌지 않을 때 밑이 비어 있으면 툭 떨어진다. 나중에 아이가 밑을 파도 마찬가지다
function topFall(e){const R=e.reg||(e.reg={}),fall=Math.abs(e.vy||0)>.01;e.n=(e.n||0)+1;if(e.sq>0)e.sq--;if(Math.hypot(e.x-Me.x,e.y-Me.y)>300||!gpu.has((e.x|0)-10,(e.y|0)-16,20,72))return;
  if(e.n%(fall?3:9)===0||!R.v&&e.n%3===0)gpu.request((e.x|0)-10,(e.y|0)-16,20,72,keep(R));const r=R.v;if(!r)return;
  const on=y=>{if(y>=world.H-14)return true;if(y>=r.y+r.h||y<r.y)return null;let n=0;for(let a=-3;a<=3;a++)if(solid(cellIn(r,e.x+a,y)))n+=Math.abs(a)<2?2:1;return n>1;};
  const wet=cellIn(r,e.x,e.y-5)===4;e.vy=Math.min(wet?.55:3.4,(e.vy||0)+(wet?.03:.15));
  if(e.vy<0){e.y+=e.vy;return;}
  for(let k=e.vy;k>0;k-=1){const s=Math.min(1,k),q=on(Math.floor(e.y+s));if(q===null)return;if(q){e.y=Math.floor(e.y+s);const v=e.vy;e.vy=0;if(v>.9){Snd.tok(v/3.4);e.sq=12;for(let i=0;i<5;i++)spark(e.x+(Math.random()-.5)*8,e.y-1,(Math.random()-.5)*1.6,-.4-Math.random()*.6,1,20);if(v>1.5)e.vy=-v*.34;}return;}e.y+=s;}}
function spinTop(e){if(e.spin>0)return;mark('top');e.spin=170;e.rest=0;Snd.boing();toast('핑그르르! 팽이가 땅을 파요');}

// ── 말과 안내 ──
// 말풍선은 글 길이만큼만 떠 있고, 말하던 친구에게서 멀어지면 사라진다. 듣다 만 이야기는 다시 누르면 이어진다
let sayQ=[],sayEnd=null;
function say(n,t,h,k,end,src){if(sayEnd){const e=sayEnd;sayEnd=null;e();} // 다른 말이 끼어들어도 별 조각은 반드시 나온다
  sayQ=[].concat(t).map(TT);sayEnd=end||null;say.n=n;say.h=h;say.k=k;say.c=0;say.src=src||null;say.far=src?Math.max(66,Math.hypot(src.x-Me.x,src.y-Me.y)+26):0;sayNext();}
function sayNext(){toastAside();const t=sayQ.shift(),last=!sayQ.length;if(say.n==='친구들')say.k=['rabbit','tiger','fairy','mint'][say.c++%4];say.now=t;$('hint').hidden=true;$('wish').hidden=true;$('say').innerHTML='<img alt=""><div><b></b><p></p>'+(last&&say.h?'<small></small>':'')+'</div><i></i>';const im=$('say').firstChild;if(say.k)im.src=portrait(say.k);else im.remove();$('say').querySelector('b').textContent=say.n;$('say').querySelector('p').textContent=t;if(last&&say.h)$('say').querySelector('small').textContent='어른께 귀띔: '+say.h;$('say').querySelector('i').textContent=last?'':'톡!';$('say').hidden=false;say.at=performance.now();say.bot=$('say').getBoundingClientRect().bottom;clearTimeout(say.t);say.live=false;Vox.stop();const my=say.id=(say.id||0)+1,all=clamp(1600+t.length*95,3000,6000)+(last&&say.h?2500:0);
  if(!VOICE[say.k]||!Vox.ready()){say.t=setTimeout(hush,all);return;}
  // 말소리에 맞춰 한 글자씩 또렷해진다. 다 말하면 읽을 시간을 조금 더 준다
  const ch=[...t].map(c=>{const i=document.createElement('i');i.textContent=c;return i;});$('say').querySelector('p').replaceChildren(...ch);say.live=true;say.t=setTimeout(hush,15000);
  Vox.say(say.k,t,{onchar:i=>{if(my!==say.id)return;for(let j=i;j>=0&&!ch[j].className;j--)ch[j].className='on';if(/[가-힣]/.test(ch[i].textContent))im.animate?.([{transform:'scale(1.04,.95)'},{transform:'none'}],{duration:110});},onend:()=>{if(my!==say.id)return;say.live=false;ch.forEach(c=>c.className='on');clearTimeout(say.t);say.t=setTimeout(hush,Math.max(all-(performance.now()-say.at),clamp(500+t.length*40,1100,2400)+(last&&say.h?2500:0)));}});}
function hush(){if(say.live){Vox.stop();return;}if(sayQ.length){Snd.ui();sayNext();return;}closeSay();}
function closeSay(){clearTimeout(say.t);say.id=(say.id||0)+1;say.live=false;Vox.stop();$('say').hidden=true;sayQ=[];const e=sayEnd;sayEnd=null;showHint();wishBar();if(e)e();}
function sayFar(){if($('say').hidden||!say.src||say.src.x===undefined)return;if(Math.hypot(say.src.x-Me.x,say.src.y-Me.y)>say.far){if(!sayEnd&&sayQ.length)say.src.rest=[say.now,...sayQ];closeSay();}}
$('say').onclick=()=>{if(performance.now()-say.at>450)hush();}; // 친구를 누른 그 손가락이 말풍선까지 닫지 않게
$('wish').onclick=()=>{const f=FR[0];if(!f)return;Snd.ui();if(!f.met){guideT=420;Snd.star();toast('길잡이 별이 잠깐 나왔어요. 그쪽에 친구가 있어요');return;}say(f.last?'친구들':PAL[f.k].name,f.last?LAST.say:palOf(f.k).say,f.last?LAST.hint:palOf(f.k).hint,f.last?'rabbit':f.k);};
// 안내와 말풍선은 한 번에 하나씩 나온다. 친구가 말하는 중이면 안내가 기다리고, 짧은 도움말은 때가 지나면 그냥 버린다
function toast(t,m,ms){if(started&&!$('say').hidden){if(ms||!toast.q?.ms)toast.q={t,m,ms,at:performance.now()};return;}
  $('toast').innerHTML=(m?`<i style="background-image:url(${swatchURL(m)})"></i>`:'')+'<span></span>';$('toast').lastChild.textContent=t;$('toast').hidden=false;$('hint').hidden=true;toast.c={t,m,ms,at:performance.now()};clearTimeout(toast.t);toast.t=setTimeout(()=>{$('toast').hidden=true;showHint();},ms||2800);}
function toastAside(){if($('toast').hidden)return;const c=toast.c;clearTimeout(toast.t);$('toast').hidden=true;if(performance.now()-c.at<(c.ms||2800)*.6&&(c.ms||!toast.q?.ms))toast.q={...c,at:performance.now()};}
const told={};function tell(k,t,m,gap=25000){const n=performance.now();if(told[k]&&n-told[k]<gap)return;told[k]=n;toast(t,m);}
function toastNext(){const q=toast.q;if(!q||!$('say').hidden||!$('toast').hidden)return;toast.q=null;if(performance.now()-q.at<(q.ms?45000:5000))toast(q.t,q.m,q.ms);}
const coarse=matchMedia('(pointer:coarse)').matches;if(coarse)document.body.classList.add('touch');
const HINTS=[['move',()=>document.body.classList.contains('touch')?'동그라미를 옆으로 밀면 걷고, 위로 밀면 날아요!':'A, D로 걷고 스페이스로 날아요! (화살표도 돼요)'],['erase',()=>'병을 누르고 흙을 문질러 보세요. 쏙쏙 담겨요!'],['draw',()=>'이번엔 크레용을 누르고 빈 곳을 문질러 보세요!'],['talk',()=>'굴을 따라 돌아다녀 보세요. 땅속 어딘가에 친구가 있어요!'],['mix',()=>'크레용을 다른 크레용 위로 끌어다 놓아 보세요. 새 재료가 태어나요!']];let hi=0,moved=0;
function hintDone(k){if(HINTS[hi]&&HINTS[hi][0]===k){hi++;Snd.pick();showHint();}else{const j=HINTS.findIndex(h=>h[0]===k);if(j>hi)HINTS.splice(j,1);}}
function showHint(){const h=HINTS[hi];$('hint').hidden=!h||!started||!$('say').hidden||!$('toast').hidden;if(h)$('hint').textContent=h[1]();}

// ── 입력 ──
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(!started)return;if(e.pointerType==='touch'&&!document.body.classList.contains('touch')){document.body.classList.add('touch');showHint();}if(rubs.size>=4)return;try{cv.setPointerCapture(e.pointerId);}catch(_){}rubDown(e);});
cv.addEventListener('pointermove',e=>{const r=rubs.get(e.pointerId);if(r){r.x=e.clientX;r.y=e.clientY;}ptr.x=e.clientX;ptr.y=e.clientY;ptr.on=e.pointerType!=='touch';});
cv.addEventListener('pointerup',rubUp);cv.addEventListener('pointercancel',e=>rubs.delete(e.pointerId));const ptr={x:0,y:0,on:false};
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('pointerdown',()=>Snd.init(),true);
{const st=$('stick'),kn=st.firstElementChild;let id=null,cx=0,cy=0;const mv=e=>{const dx=(e.clientX-cx)/50,dy=(e.clientY-cy)/50,l=Math.max(1,Math.hypot(dx,dy));inp.mx=dx/l;inp.my=dy/l;kn.style.transform=`translate(${inp.mx*44}px,${inp.my*44}px)`;};
 st.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;st.setPointerCapture(id);const r=st.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;mv(e);});st.addEventListener('pointermove',e=>e.pointerId===id&&mv(e));const end=e=>{if(e.pointerId!==id)return;id=null;inp.mx=inp.my=0;kn.style.transform='';};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);}
addEventListener('keydown',e=>{if(!started||e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey)return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;Snd.init();if(/^Digit[1-9]$/.test(e.code)&&recent[e.code[5]-1])pickCrayon(recent[e.code[5]-1]);if(e.code==='KeyQ')setMode(mode==='draw'?'erase':'draw');if(e.code==='Tab')$('box').hidden?openBox():$('box').hidden=true;if(e.code==='Escape')$('box').hidden=$('rep').hidden=$('born').hidden=$('book').hidden=true;if(e.code==='KeyE'){if(!$('say').hidden)hush();else{const f=TAP().filter(f=>f.x!==undefined&&Math.hypot(f.x-Me.x,f.y-Me.y)<44)[0];if(f)(f.tap||talk)(f);}}});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
addEventListener('wheel',e=>{if(!started||!$('box').hidden)return;const i=recent.indexOf(sel);pickCrayon(recent[(i+(e.deltaY>0?1:recent.length-1)+recent.length)%recent.length]);},{passive:true});
$('box').addEventListener('click',e=>{if(performance.now()-boxAt<380)return;if(e.target===$('box')||e.target.closest('.x'))$('box').hidden=true;});$('rep').addEventListener('click',e=>{if(e.target.closest('.x'))$('rep').hidden=true;});

// ── 화면 크기: 기기가 버거워하면 해상도를 낮춘다 ──
let q=1;function resize(){const d=Math.min(window.devicePixelRatio||1,2)*q,w=Math.max(280,innerWidth),h=Math.max(280,innerHeight);DPR=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d);const cells=w<700||h<500?48000:58000;const b=d/q;SC=Math.max(2,Math.round(Math.sqrt(w*h*b*b/cells)))*q;}
addEventListener('resize',resize);
const TX={};let manC=document.createElement('canvas');manC.width=120;manC.height=100;const mc=manC.getContext('2d');
const giftC=mkC(96,96,g=>{const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*4,y*4,w*4,h*4);};
  R(2,11,20,12,'#5c1420');R(3,12,18,10,'#d8412f');R(3,12,2,10,'#ef6d58');R(18,12,3,10,'#ad2c30');R(3,20,18,2,'#ad2c30');R(1,7,22,5,'#5c1420');R(2,8,20,3,'#ef5b45');R(2,8,20,1,'#ff8a78');R(19,9,3,2,'#c8352f');
  R(10,8,4,14,'#f0b429');R(10,8,2,14,'#ffe27a');R(13,8,1,14,'#c98f22');for(const [x,y] of[[6,14],[7,18],[16,13],[17,17]])R(x,y,1,1,'#ffd0b8');
  for(const s of[0,1]){const F=(x,y,w,h,c)=>R(s?24-x-w:x,y,w,h,c);F(4,2,7,5,'#8a5c14');F(5,1,5,1,'#8a5c14');F(5,3,5,3,'#ffd23f');F(5,2,4,1,'#ffe88f');F(7,4,2,1,'#b87a1c');}R(10,3,4,5,'#8a5c14');R(11,4,2,3,'#ffe27a');});
const handC=mkC(96,96,g=>{const p=new Path2D('M30 8Q38 2 43 11L52 40Q58 34 63 40 70 36 74 44 82 43 83 53L82 74Q78 92 58 92H50Q38 90 32 78L18 60Q14 50 24 50L36 58 26 18Q24 11 30 8Z');g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#2b1a3a';g.stroke(p);g.fillStyle='#fff3e2';g.fill(p);g.strokeStyle='#d8a888';g.lineWidth=3;g.beginPath();g.moveTo(54,46);g.lineTo(57,56);g.moveTo(66,46);g.lineTo(68,56);g.stroke();});
const flagC=mkC(48,64,g=>{g.fillStyle='#5a3a22';g.fillRect(6,2,5,62);g.fillStyle='#d8412f';g.beginPath();g.moveTo(11,4);g.lineTo(45,15);g.lineTo(11,27);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.arc(20,15,4,0,7);g.fill();});
function loadTex(){popT={};for(const k in IMG)TX[k]=gpu.texFrom(IMG[k],true);renderTree();TX.tree=gpu.texFrom(treeArt);TX.hand=gpu.texFrom(handC,true);TX.man=gpu.texFrom(manC);TX.star=gpu.texFrom(ornC('piece',0));TX.gift=gpu.texFrom(giftC);TX.flag=gpu.texFrom(flagC,true);[...COLS.map(c=>c[0]).slice(0,16),...CRAYON.map(c=>`rgb(${c})`)].forEach((c,i)=>{TX['c'+i]=gpu.texFrom(mkC(1,1,g=>{g.fillStyle=c;g.fillRect(0,0,1,1);}));});
  TX.ring=gpu.texFrom(mkC(64,64,g=>{g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(32,32,27,0,7);g.stroke();g.strokeStyle='#231c3a';g.lineWidth=2;g.beginPath();g.arc(32,32,31,0,7);g.stroke();}),true);
  TX.arrow=gpu.texFrom(mkC(64,64,g=>{g.fillStyle='#fffdf7';g.strokeStyle='#2b1a3a';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(14,12);g.lineTo(54,32);g.lineTo(14,52);g.lineTo(23,32);g.closePath();g.stroke();g.fill();}),true);
  fosTex();TX.cool=gpu.texFrom(mkC(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(120,235,240,.75)');q.addColorStop(1,'rgba(60,170,220,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}),true);TX.warm=gpu.texFrom(mkC(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,225,120,.8)');q.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}),true);
  bugTex();moreTex();for(const f of FR)bubTex(f);}
function bubTex(f){f.c=mkC(96,96,()=>{});f.t=gpu.texFrom(f.c,true);f.lp=-1;}
function bubble(f){const p=Math.round(f.p*40)+(f.met?100:0);if(p===f.lp)return;f.lp=p;const g=f.c.getContext('2d');g.clearRect(0,0,96,96);if(!f.met){const z=PAL[f.k].act==='sleep';g.font=(z?'60':'88')+'px Ttangsok,sans-serif';g.textAlign='center';g.lineWidth=16;g.lineJoin='round';g.strokeStyle='#2b1a3a';g.fillStyle=z?'#cfe0ff':'#ffe27a';g.strokeText(z?'쿨':'!',48,z?70:78);g.fillText(z?'쿨':'!',48,z?70:78);}else{g.fillStyle='#fffdf7';g.beginPath();g.arc(48,48,40,0,7);g.fill();const ic=IC[M_[f.m][0]];g.fillStyle=COLS[f.m][0];g.strokeStyle='#262433';g.lineWidth=3;g.beginPath();g.arc(48,48,25,0,7);g.fill();g.stroke();if(ic){const m=[...ic.matchAll(/d="([^"]+)"/g)];g.save();g.translate(48-16.8,48-16.8);g.scale(1.4,1.4);g.strokeStyle=lum(COLS[f.m][0])>.55?'#262433':'#fffdf6';g.lineWidth=2.6;g.lineCap=g.lineJoin='round';for(const d of m)g.stroke(new Path2D(d[1]));g.restore();}g.strokeStyle='#e4dcc8';g.lineWidth=10;g.beginPath();g.arc(48,48,38,0,7);g.stroke();g.strokeStyle='#d8412f';g.lineCap='round';g.beginPath();g.arc(48,48,38,-1.57,-1.57+6.283*Math.max(.001,f.p));g.stroke();}gpu.texUpdate(f.t,f.c);}

// ── 한 틱, 한 화면 ──
const segA=new Float32Array(24),brA=new Float32Array(24),lpA=new Float32Array(48),lcA=new Float32Array(36);let shotAt=-1;
function step(){frameN++;strokes.length=0;stepMe();rubStep();for(const f of FR)f.last&&f!==FR[0]?stepGuest(f):stepWish(f);for(const f of TOP_)if(f.joy>0)f.joy--;stepMate();stepPiece();stepExtra();stepFos();sayFar();stepHelp();stepBugs();stepPops();stepMore();toastNext();for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(--p.t<=0){sparks[i]=sparks[sparks.length-1];sparks.pop();}}
  segA.fill(0);brA.fill(0);strokes.slice(0,6).forEach((s,i)=>{segA.set(s.s,i*4);brA.set(s.b,i*4);});const [hw,h]=dims();
  gpu.step({passes:PASS,seg:segA,br:brA,body:[Me.x+.5,Me.y-h/2,hw+1.5,h/2+.6],eat:Me.eat||0,shed:Me.shed?(Me.roof&&Me.wt>5?4:1):0,imp});imp=null;
  gpu.request(Me.x-56,Me.y-62,112,112,keep(regS));
  const f=FR[0];gpu.dq=f&&f.wish==='light'&&!f.last?lerp(gpu.dq,.78*(1-f.p),.03):0;
  if(started){moved+=Math.abs(Me.vx);if(moved>90)hintDone('move');if(frameN%240===0)Snd.setMood(Me.y<world.surf[clamp(Me.x|0,0,world.W-1)]+6?'sky':Me.y>world.H*.78?'fossil':night.mood||'root');}
  const vw=cv.width/SC,vh=cv.height/SC,wide=vw>vh*1.15,tx=started?Me.x-vw/2+Me.face*vw*.04:world.tree-vw*(wide?.79:.5),ty=started?Me.y-Math.max(vh*(vh>vw?.44:.55),$('say').hidden?0:Math.min(vh*.8,(say.bot||0)*DPR/SC+42)):world.surf[world.tree]-vh*(wide?.74:introF(vh));cam.x+=(tx-cam.x)*.09;cam.y+=(ty-cam.y)*.1;cam.x=vw>world.W?(world.W-vw)/2:clamp(cam.x,0,world.W-vw);cam.y=clamp(cam.y,-150,Math.max(-150,world.H-vh));gpu.follow(cam.x+vw/2,cam.y+vh/2,vw,vh);}
// 첫 화면이 좁을 때: 제목과 시작 단추가 겨울나무 꼭대기를 가리지 않게, 나무를 단추 아래로 내린다(땅은 화면 안에 남긴다)
function introF(vh){const e=$('intro').hidden?null:$('intro').querySelector('.late');if(!e)return .86;const ib=e.getBoundingClientRect().bottom*DPR/SC;return clamp((122+ib)/vh,.86,.95);}
// 멀리 옮겨 갈 때는 화면도 바로 따라간다
function camSnap(){const vw=cv.width/SC,vh=cv.height/SC;cam.x=clamp(Me.x-vw/2,0,Math.max(0,world.W-vw));cam.y=clamp(Me.y-vh*(vh>vw?.44:.55),-150,Math.max(-150,world.H-vh));gpu.follow(cam.x+vw/2,cam.y+vh/2,vw,vh);}
function stepGuest(f){const r=FR[0].reg?.v;if(f.joy>0)f.joy--;if(f.x===undefined){f.x=world.main[0]+f.off;f.y=world.main[1]+world.main[3]*.3;}if(r)settle(f,r);}
const X=x=>(x-cam.x)*SC,Y=y=>(y-cam.y)*SC;
const glow=(x,y,s)=>gpu.sprite(TX.warm,X(x),Y(y),s*SC,s*SC,{mid:1,add:1});
function drawPal(f,h0){const act=PAL[f.k].act,im=IMG[f.k],h=h0*SC,w=h*im.width/im.height,slp=act==='sleep'&&!f.ok&&!f.calm,q=palMove(f.k,time),j=f.joy>0?Math.abs(Math.sin(f.joy*.085*(.7+q.sp*.35)+q.ph))*(3.6+q.sp*1.6):0,dry=act==='swim'&&!f.wet&&!f.calm;
  const up=slp?0:j||(act==='swim'&&!f.wet&&!f.calm?0:q.up),sx=slp?1:q.sx,sy=slp?1+Math.sin(time*1.3+q.ph)*.025:q.sy+(f.gulp>0?Math.sin(f.gulp*.5)*.12:0); // 돌아설 때는 얇아졌다가 넓어진다
  f.fc=f.fc===undefined?(f.dir<0?-1:1):f.fc+clamp((f.dir<0?-1:1)-f.fc,-.085,.085);const tw=Math.sin(f.fc*1.5708)*(f.calm&&!j?q.face:1),fw=(Math.abs(tw)<.1?(tw<0?-.1:.1):tw)*nat(f.k);
  gpu.sprite(TX[f.k],X(f.x),Y(f.y-up),w*fw*sx,h*sy,{wob:act==='wobble'?.06:.028,ph:q.ph,sp:.7+q.sp*.35,rot:f.zap>0?(Math.random()-.5)*.25:slp?0:dry?Math.sin(time*9)*.05:q.rot});}
function draw(){lpA.fill(-999);lcA.fill(0);const k=.95,L=[[Me.x,Me.y-7,k,k*.9,k*.76]];gpu.me=[Me.x,Me.y-8,sk('cat')?1.35:0];if(piece)L.push([piece.x,piece.y,1.2,1,.5]);for(const f of FR)if(f.x!==undefined&&f.wish!=='light'||f.ok)L.push([f.x,f.y-f.h,.8,.62,.4]);for(const e of EX)L.push([e.x,e.y-5,.5,.42,.2]);if(fos?.awake){L.push([fos.gx,fos.gy,.6,.95,1.05]);L.push([fos.gx+fos.dir*14,fos.gy-4,.5,.85,.95]);}for(const b of bugs)if(b.k===34){const g=.5+.5*Math.sin(b.t*.11);L.push([b.x,b.y,.55*g+.12,.75*g+.15,.2*g]);}L.slice(0,12).forEach((l,i)=>{lpA.set(l.slice(0,2),i*4);lcA.set(l.slice(2),i*3);});gpu.lights(lpA,lcA);const cx0=cam.x,cy0=cam.y;if(shake>.1){const k=SAVE.calm?.15:.7;cam.x+=(Math.random()-.5)*shake*k;cam.y+=(Math.random()-.5)*shake*k;shake*=.88;}gpu.view(cam.x,cam.y,SC,time);drawBugs();
  // 트리와 별 조각
  const ts=world.surf[world.tree]+3;if(Y(ts)>-20){gpu.sprite(TX.tree,X(world.tree),Y(ts),120*SC,130*SC);GL.forEach(([a,b,z,k],i)=>{const q=z*(.9+.2*Math.sin(time*2.2+i*1.7))*SC;gpu.sprite(TX.warm,X(world.tree+a),Y(ts+b),q,q,{mid:1,add:1,dark:k||1});});for(const f of TOP_)drawPal(f,f.h);}
  const f0=FR[0];if(f0&&f0.wish==='raise'&&f0.y0!==undefined&&!f0.last)for(const a of[-34,34])gpu.sprite(TX.flag,X(world.main[0]+a),Y(flagY+3),9*SC,12*SC);
  for(const e of EX){if(e.kind==='gift'){glow(e.x,e.y-5,22+Math.sin(time*3)*3);const o=e.open?Math.max(0,e.open/60):1;gpu.sprite(TX.gift,X(e.x),Y(e.y+Math.sin(time*2.4)*.7),12*SC*o,12*SC*(2-o)*o);}else{const w=15+(e.spin>0?Math.sin(e.spin*1.1)*4:0);const z=(e.sq||0)/12,air=!e.spin&&Math.abs(e.vy||0)>.5;gpu.sprite(TX.top,X(e.x),Y(e.y+1),w*SC*(1+z*.22),14*SC*(1-z*.24),{rot:e.spin>0?Math.sin(e.spin*.3)*.08:air?Math.sin(e.n*.35)*.3:.35});}}
  drawFos();
  if(mate)drawPal(mate,mate.h*.72);
  for(const f of FR){if(f.x===undefined)continue;drawPal(f,f.h);if(!f.ok&&(!f.last||f===FR[0])&&f.t){bubble(f);gpu.sprite(f.t,X(f.last?world.main[0]:f.x),Y((f.last?world.main[1]-6:f.y-f.h-3)+Math.sin(time*2)*.6),(f.last?18:13)*SC,(f.last?18:13)*SC);}}
  // 눈사람
  mc.clearRect(0,0,120,100);const ox=60,oy=90,n=Me.n,sc={red:['#8f0c0c','#d01818'],long:0,kite:['#1f7568','#2f9e8f'],bell:['#a97c10','#e3b235'],leaf:['#2a7436','#4cb06e'],night:['#262a70','#4a52c8']}[Me.scarf];for(let i=1;i<n.length;i++){const a=n[i-1],b=n[i],c2=sc||[['#3d5bb8','#5a7be0'],['#a93c72','#e05a9c'],['#b78a1c','#f0c23c'],['#2b7a4c','#4cb06e']][i%4];for(const [c,o] of[[c2[0],1],[c2[1],0]]){mc.strokeStyle=c;mc.lineWidth=(Me.scarf==='kite'&&i>5?7:4)+o;mc.lineCap='square';mc.beginPath();mc.moveTo(ox+(a.x-Me.x)*2,oy+(a.y-Me.y)*2+o);mc.lineTo(ox+(b.x-Me.x)*2,oy+(b.y-Me.y)*2+o);mc.stroke();}}
  if(Me.zap>0&&frameN%6<3){mc.save();mc.translate((Math.random()-.5)*2,0);}else mc.save();drawSnowman(mc,ox,oy,2,Me);if(Me.soot>0){mc.globalCompositeOperation='source-atop';mc.fillStyle=`rgba(38,32,44,${Math.min(.72,Me.soot/90)})`;for(let i=0;i<26;i++){mc.fillRect(ox-14+hash(i,3)*28|0,oy-32+hash(i,7)*30|0,3+hash(i,5)*4|0,2+hash(i,9)*3|0);}mc.globalCompositeOperation='source-over';}mc.restore();gpu.texUpdate(TX.man,manC);gpu.sprite(TX.man,X(Me.x+.5),Y(Me.y+5),60*SC,50*SC);
  for(const p of sparks)gpu.sprite(TX['c'+p.c],X(p.x),Y(p.y),SC*1.4,SC*1.4);
  drawMore();drawPops();
  if(piece){glow(piece.x,piece.y,38);gpu.sprite(TX.star,X(piece.x),Y(piece.y),20*SC,20*SC,{mid:1,rot:Math.sin(time*3)*.4});}
  if(frameN===shotAt){shotAt=-1;takeShot();}
  if(started){drawDemo();guide();const rs=[...rubs.values()].filter(r=>!r.fr).map(r=>[r.x,r.y,brushR(r.m==='erase')]);if(ptr.on&&!rs.length)rs.push([ptr.x,ptr.y,brushR(mode==='erase')]);for(const [x,y,r] of rs){const s=(r+1.5)*2*SC;gpu.sprite(TX.ring,x*DPR,y*DPR+s/2,s,s);}}cam.x=cx0;cam.y=cy0;}
// 화면 밖의 친구 쪽 가장자리에서 별이 반짝인다
// 친구 방으로 데려다준다. 몸이 놓일 자리는 비워 둔다
function toPal(){const [x,y,a]=world.main;Me.x=x+a*.42;Me.y=y+2;Me.vx=Me.vy=0;regS.v=null;was.d=null;reg=null;$('home').hidden=true;for(const n of Me.n){n.x=n.px=Me.x;n.y=n.py=Me.y-8;}if(mate){mate.x=Me.x+12;mate.y=Me.y;}camSnap();Snd.star();}
function toTop(){[Me.x,Me.y]=world.spawn;Me.vx=Me.vy=0;regS.v=null;was.d=null;reg=null;for(const n of Me.n){n.x=n.px=Me.x;n.y=n.py=Me.y-8;}camSnap();}
// 이 밤 넘어가기: 별 조각과 장식은 그대로 받는다
function skipNight(){const f=FR[0];sayEnd=null;closeSay();piece=null;if(!f.ok){f.ok=f.met=1;f.p=1;done_=true;}if(night.last)return ending();if(!shotURL)takeShotSafe();finishWish();toTree();}
function takeShotSafe(){draw();takeShot();}
function guide(){const f=FR[0];if(!f||f.ok||!f.met&&guideT<=0)return;const x=X(world.main[0]),y=Y(world.main[1]),w=cv.width,h=cv.height,m=34*DPR;if(x>m&&x<w-m&&y>m&&y<h-m)return;const cx=X(Me.x),cy=Y(Me.y-8),a=Math.atan2(y-cy,x-cx),R=Math.min(w,h)*.33,s=(38+Math.sin(time*4)*3)*DPR,px=cx+Math.cos(a)*R,py=cy+Math.sin(a)*R;gpu.sprite(TX.warm,px,py,s*2.2,s*2.2,{mid:1,add:1});gpu.sprite(TX.star,px,py,s,s,{mid:1});gpu.sprite(TX.arrow,px+Math.cos(a)*s*.95,py+Math.sin(a)*s*.95,s*.5,s*.5,{mid:1,rot:a});}
let GL=[];let shotURL='';function takeShot(){try{const w=cv.width,h=cv.height,k=Math.min(w/8,h/5),sw=k*8,sh=k*5,f=FR[0],nr=f&&Math.hypot(f.x-Me.x,f.y-Me.y)<110,cx=clamp(X(nr?(f.x+Me.x)/2:Me.x)-sw/2,0,w-sw),cy=clamp(Y(nr?(f.y+Me.y)/2-10:Me.y-10)-sh/2,0,h-sh);shotURL=mkC(400,250,g=>g.drawImage(cv,cx,cy,sw,sh,0,0,400,250)).toDataURL('image/jpeg',.72);}catch(e){shotURL='';}}
let last=0,acc=0,ema=16.7,slow=0,bench=null,dts=[],paused=false;
function loop(t){requestAnimationFrame(loop);if(!booted||document.hidden||lost||paused){last=t;return;}const raw=t-last||16.7,dt=Math.min(100,raw);last=t;time+=dt/1000;
  if(bench){bench(raw);return;}
  ema+=(dt-ema)*.04;dts.push(dt);if(dts.length>240)dts.shift();
  if(started&&ema>24&&++slow>150&&(q>.55||gpu.W>=768)){if(q>.7||gpu.W<768){q-=.22;resize();}else gpu.shrink(cam.x+cv.width/SC/2,cam.y+cv.height/SC/2);slow=0;ema=16.7;}else if(ema<=24)slow=0;
  gpu.poll();acc+=dt;let n=0;while(acc>=15.9&&n<2){step();acc=Math.max(0,acc-16.667);n++;}if(n===2)acc=Math.min(acc,16);if(n){draw();gpu.flush();}} // 120Hz 화면에서도 60번만 그린다

// ── 속도 재기: 가루 계산을 1, 2, 4… 배로 늘리며 언제 느려지는지 본다 ──
function runBench(){gpu.push();const d0=dts.slice().sort((a,b)=>a-b),base=[],res=[];const M=[1,2,4,8,16,32];let k=0,n=0,sum=0,cnt=0,tot=0,skip=10;$('bm').hidden=false;const lag=gpu.lag;
  bench=dt=>{n++;tot+=dt;if(n>skip){sum+=dt;cnt++;}gpu.poll();const [hw,h]=dims();segA.fill(0);brA.fill(0);for(let i=0;i<M[k];i++)gpu.step({passes:PASS,seg:segA,br:brA,body:[0,0,1,1],eat:0});draw();gpu.flush();$('bm').textContent=`재는 중… 가루 계산 ${M[k]}배`;
    if(n>=46||sum>1500&&cnt>2){const a=sum/cnt;res.push([M[k],a]);n=sum=cnt=0;skip=a>40?3:10;k++;if(k>=M.length||tot>14000||a>res[0][1]*1.6&&a>25||a>120){bench=null;gpu.pull();$('bm').hidden=true;report(res,d0,lag);last=performance.now();acc=0;}}};}
function report(res,d0,lag){ // lag: 재기 전에 놀면서 잰 되읽기 시간. 재는 동안의 값은 방학책을 펴 둔 시간이 섞여 쓸 수 없다
  const e=gpu.gl.getExtension('WEBGL_debug_renderer_info'),name=e?gpu.gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'알 수 없음',b=res[0][1],ok=res.filter(r=>r[1]<=b*1.25||r[1]<17.5).pop()[0],avg=d0.reduce((a,c)=>a+c,0)/(d0.length||1),low=d0[Math.floor(d0.length*.98)]||0;
  const verdict=avg>24?'조금 버거워요. 계산을 줄이거나 화면을 가볍게 해야 해요.':ok>=8?'아주 넉넉해요. 재료와 반응을 다 옮겨도 돼요.':ok>=3?'충분해요. 본편을 옮길 수 있어요.':'돌아가지만 여유가 적어요.';
  const txt=[`눈사람의 겨울방학 속도`,`평소 초당 ${Math.round(1000/avg)}장 (가장 느릴 때 ${Math.round(1000/low)}장)`,`가루 계산 여유 ${ok}배${ok===32?' 이상':''}`,`GPU 되읽기 ${lag.toFixed(0)}ms`,`화면 ${cv.width}×${cv.height}, 한 칸 ${+SC.toFixed(1)}픽셀, 해상도 ${Math.round(q*100)}%`,`그래픽: ${name}`,res.map(r=>`${r[0]}배 ${r[1].toFixed(1)}ms`).join(', '),navigator.userAgent];
  $('rep').hidden=false;$('rv').textContent=verdict;$('rn').innerHTML=`<div><b>${Math.round(1000/avg)}</b>초당 장면</div><div><b>${ok}배</b>계산 여유</div><div><b>${lag.toFixed(0)}ms</b>되읽기</div>`;$('rt').value=txt.join('\n');}
$('cp').onclick=()=>{const ok=()=>$('cp').textContent='복사했어요';(navigator.clipboard?.writeText($('rt').value)||Promise.reject()).then(ok,()=>{$('rt').select();$('cp').textContent=document.execCommand('copy')?'복사했어요':'위 글을 길게 눌러 복사해 주세요';});};

// ── 밤을 연다 ──
const rgb=c=>[1,3,5].map(o=>parseInt(c.slice(o,o+2),16)/255);
function openWorld(n){night=n;const P=n.last?null:palOf(n.pal),o={...n,wish:n.last?'fairy':P.wish,room:n.last?[84,42]:P.room};world=makeWorld(o);gpu.load(world,...world.spawn);gpu.sky=n.sky.map(rgb);gpu.tint=rgb(n.tint);gpu.dk=world.main;gpu.dq=!n.last&&P.wish==='light'?.78:0;
  toast.q=null;bugs.length=sparks.length=pops.length=0;rubs.clear();regS.v=null;was.d=null;reg=null;done_=false;piece=null;helpT=helpP=demo=guideT=stay=0;sx0=sy0=-999;clearTimeout(say.t);say.id=(say.id||0)+1;say.live=false;Vox.stop();sayQ=[];sayEnd=null;shotURL='';refreshTree();GL=glows();gpu.texUpdate(TX.star,n.free||n.last?starBig:ornC('piece',n.n));shotAt=-1;Me=newMe(...world.spawn);found0=new Set(found);frameN=0;
  if(n.last){FR=SAVE.pals.map((k,i)=>mkFriend(k,{last:1,calm:1,wish:'fairy',m:31,goal:LAST.goal,off:-64+i*16}));mate=null;TOP_=[];}
  else{FR=[mkFriend(n.pal)];const near=[-24,30,-44,50,-66,72,-88,94,116];TOP_=SAVE.pals.filter(k=>k!==n.pal&&k!==mate?.k).map((k,i)=>{const x=world.tree+near[i];return mkFriend(k,{x,y:world.surf[x]+1,calm:1,ok:1,dir:near[i]<0?1:-1,tap:cheer});});}
  fos=world.fos?{...world.fos,p:0}:null;EX=[];initMore();if(world.gift)EX.push({kind:'gift',x:world.gift[0],y:world.gift[1],h:12,w:11,tap:openGift});for(const [x,y] of world.gifts||[])EX.push({kind:'gift',x,y,h:12,w:11,more:1,tap:openGift});if(world.top&&(n.n>0||n.free))EX.push({kind:'top',x:world.top[0],y:world.top[1],h:13,w:11,tap:spinTop});
  if(mate){mate.x=Me.x-16;mate.y=Me.y;mate.tap=()=>mateTalk();}for(const f of FR)bubTex(f);
  const vw=cv.width/SC,vh=cv.height/SC;const wide=vw>vh*1.15;cam.x=clamp(world.tree-vw*(wide?.79:.5),0,Math.max(0,world.W-vw));cam.y=world.surf[world.tree]-vh*(wide?.74:introF(vh));Snd.setStage(0);songFor(n);Snd.setMood('sky');$('home').hidden=true;$('say').hidden=true;$('wish').hidden=true;hud();}
let found0=new Set();const starBig=mkC(120,120,g=>{g.imageSmoothingEnabled=false;g.drawImage(starC,14,14,92,92);}),starBigU=starBig.toDataURL(),starURL=()=>night.free||night.last?starBigU:ornURL('piece',night.n);
// 이야기의 밤은 저마다 제 곡이 있고, 새 밤은 두세 곡을 섞어 편곡한다
function songFor(n){if(n.last)return Snd.setSong({a:'main'});if(!n.free)return Snd.setSong({a:n.pal});const K=Object.keys(PAL),z=n.seed;Snd.setSong({a:K[z%9],style:K[(z*7+3)%9],b:K[(z*5+1)%9],tr:[-5,-3,0,2,4][z%5],v:1+z%97});}
function cheer(f){f.joy=70;blip(PAL[f.k]);say(PAL[f.k].name,['{아}, 잘 다녀와! 겨울나무는 우리가 지킬게.','오늘은 어떤 친구를 만날까?',SAVE.lit?'겨울나무가 반짝반짝해!':'겨울나무에 언제 불이 켜질까?','눈 위에서 노는 것도 재밌어.'][Math.random()*4|0],'',f.k,null,f);}
function hud(){const n=SAVE.stars;$('stars').innerHTML=Array.from({length:9},(_,i)=>i<n?`<img src="${ornURL('piece',i)}" alt="">`:'<i></i>').join('');$('stars').setAttribute('aria-label',`별 조각 ${n}개`);}

// ── 시작 ──
let lost=false,saved=null;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});cv.addEventListener('webglcontextrestored',()=>{if(saved)world.data=saved.d;regS.v=null;was.d=null;gpu.init(world,cam.x+cv.width/SC/2,cam.y+cv.height/SC/2);loadTex();for(const f of FR)bubTex(f);lost=false;last=performance.now();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(booted&&!lost)saved=gpu.readAll();rubs.clear();Snd.suspend(true);}else{Snd.suspend(false);last=performance.now();}});
const IMG={};
Promise.all([new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r)),...Object.keys(SPR_SRC).filter(k=>k!=='title').map(k=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{IMG[k]=i;r();};i.src=SPR_SRC[k];})),document.fonts.load('30px Ttangsok','가A!').catch(()=>{})]).then(()=>{
  $('logo').src=SPR_SRC.title;logoBig();const n0=nightAt(SAVE.at);let ok=false,err='';world=makeWorld({seed:1,n:0,wish:'snow',room:[52,30],need:[3],land:[],sky:[]});Me=newMe(...world.spawn);resize();try{ok=gpu.init(world);if(ok)loadTex();}catch(e){err=e.message;console.error(e);ok=false;}
  if(!ok){$('intro').innerHTML='<p id="no">이 기기의 브라우저에서는 게임 화면을 열 수 없어요. 기기를 최신 버전으로 업데이트하거나 다른 브라우저로 열어 주세요.</p>';return;}
  openWorld(n0);booted=true;drawTray();setMode('erase');requestAnimationFrame(loop);title();});
