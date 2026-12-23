// ───────── 기쁨 조각: 하트, 음표, 반짝임 ─────────
// 픽셀 그림을 그대로 돌리면 칸이 비스듬해지므로, 기울기 다섯 단계를 저마다 다시 찍어 둔다
// 친구마다 h: 하트 색(주로 쓰는 색, 곁들이는 색, 아주 가끔), n: 음표 색, s: 반짝임 색, mix: [큰 하트, 작은 하트, 음표, 반짝임] 개수,
// v 튀는 힘, up 떠오르는 빠르기, sw 살랑임, hz 살랑이는 빠르기, hop 통통 튐
const JOY={
 rabbit:{h:['#ff9dbb','#ffcfdc','#fff4ea'],n:['#ffd877'],s:'#fff3c4',mix:[7,7,4,9],v:1.15,up:.2,sw:.5,hz:.11,hop:1},
 fish:{h:['#8fd65a','#f3e463','#58c8dc'],n:['#ff9468'],s:'#d6f7ff',mix:[6,7,5,9],v:1,up:.26,sw:1,hz:.14},
 deer:{h:['#ff9fb4','#e8ae82','#ffd9c2'],n:['#f7c6d6'],s:'#ffe9c9',mix:[6,6,3,9],v:.72,up:.13,sw:.6,hz:.045},
 mint:{h:['#7fdfc4','#bdf3e0','#ffd66b'],n:['#7fdfc4','#ffe08a','#bdf3e0'],s:'#e2fff6',mix:[4,4,12,8],v:1.05,up:.2,sw:.6,hz:.08},
 boat:{h:['#ec5a44','#ff9a7c','#5f9bea'],n:['#cfe4ff','#5f9bea'],s:'#fff1d0',mix:[8,4,5,8],v:.85,up:.17,sw:1.15,hz:.05},
 cat:{h:['#ffe07a','#fff1b5','#a4e2b2'],n:['#fff1b5'],s:'#fffbe0',mix:[2,14,3,10],v:.7,up:.15,sw:.4,hz:.07},
 jelly:{h:['#69d160','#aeed84','#ff93ba'],n:['#79b9ff'],s:'#e9ffd2',mix:[11,3,3,8],v:.8,up:.12,sw:.9,hz:.12},
 fairy:{h:['#f8addb','#d2b9ff','#ffdcef'],n:['#d2b9ff'],s:'#fdf0ff',mix:[4,6,4,16],v:.85,up:.1,sw:.7,hz:.06},
 tiger:{h:['#ff9d3c','#ffce5a','#e8693a'],n:['#7dd284'],s:'#ffe9a0',mix:[8,5,5,9],v:1.45,up:.24,sw:.5,hz:.16},
 gift:{h:['#ff8fa8','#ffd0d9'],n:['#ffe08a'],s:'#fff0b0',mix:[2,3,1,16],v:.95,up:.17,sw:.5,hz:.08},
 fossil:{h:['#8fdfe6'],n:['#a9ecec','#79c7da'],s:'#d8fbff',mix:[0,0,7,17],v:.6,up:.1,sw:.8,hz:.04},
};
const POPSH=(()=>{ // 모양: 가운데가 0, 한 칸이 1
  const box=(x,y,a,b,c,d)=>x>=a&&x<=c&&y>=b&&y<=d,oval=(x,y,a,b,r,s,t=0)=>{const u=x-a,v=y-b,c=Math.cos(t),n=Math.sin(t),p=u*c+v*n,q=v*c-u*n;return p*p/(r*r)+q*q/(s*s)<=1;};
  return{H:[9],h:[7],n:[11,(x,y)=>oval(x,y,-1.3,2.9,1.95,1.5,-.35)||box(x,y,-.4,-4.4,.65,2.9)||box(x,y,.6,-4.4,2.6-(y<-3.4?1:0),-2.5)||box(x,y,1.7,-3.4,2.8,-.9)],
   m:[13,(x,y)=>oval(x,y,-3.1,2.9,1.8,1.45,-.35)||oval(x,y,2.4,2.3,1.8,1.45,-.35)||box(x,y,-2.4,-3.6,-1.4,2.9)||box(x,y,3.1,-4.2,4.1,2.3)||x>=-2.4&&x<=4.1&&y>=-3.6-(x+2.4)*.1&&y<=-1.5-(x+2.4)*.1]};})();
// 하트는 작아서 손으로 찍었다: 똑바로, 조금 기울어, 더 기울어 (반대쪽은 뒤집는다)
const HEARTS={H:['.XX...XX.|XXXX.XXXX|XXXXXXXXX|XXXXXXXXX|.XXXXXXX.|..XXXXX..|...XXX...|....X....', '..XX.....|.XXXX.XX.|XXXXXXXX.|XXXXXXXXX|.XXXXXXXX|.XXXXXXX.|..XXXXX..|..XXX....|..X......', '.XX......|XXXX.....|XXXXX.XX.|XXXXXXXXX|XXXXXXXXX|.XXXXXXXX|.XXXXXXX.|.XXXX....|.X.......'],h:['.X.X.|XXXXX|XXXXX|.XXX.|..X..', '.XX...|XXX.XX|XXXXXX|.XXXXX|.XXXX.|.XX...', '.XX...|XXX.XX|XXXXXX|.XXXXX|.XXXX.|.XX...']};
const popHex=(c,k)=>{const v=parseInt(c.slice(1),16),f=q=>Math.max(0,Math.min(255,k>0?q+(255-q)*k:q*(1+k)))|0;return`rgb(${f(v>>16)},${f(v>>8&255)},${f(v&255)})`;};
function popArt(sh,t,c){const [N,fn]=POPSH[sh],a=t*.3,ca=Math.cos(a),sa=Math.sin(a),B=HEARTS[sh]?.[Math.abs(t)].split('|'),on=(x,y)=>{if(x<0||y<0||x>=N||y>=N)return 0;if(B){const w=B[0].length,q=x-(N-w>>1);return B[y-(N-B.length>>1)]?.[t<0?w-1-q:q]==='X';}let k=0;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const u=x+(i+.5)/6-N/2,v=y+(j+.5)/6-N/2;k+=fn(u*ca+v*sa,v*ca-u*sa)?1:0;}return k>=17;};
  const L=popHex(c,.55),D=popHex(c,-.3),heart=sh==='H'||sh==='h';return mkC(N,N,g=>{let hi=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!on(x,y))continue;g.fillStyle=!on(x,y+1)?D:c;if(heart&&!hi&&on(x-1,y)&&on(x+1,y)&&on(x,y-1)&&on(x,y+1)){hi=1;g.fillStyle=L;}g.fillRect(x,y,1,1);}});}
// 반짝임: 점 → 작은 십자 → 엑스 → 큰 십자. 커졌다가 작아진다
function twArt(k,c){const L=popHex(c,.7);return mkC(7,7,g=>{const P=(x,y,q)=>{g.fillStyle=q;g.fillRect(3+x,3+y,1,1);};const R=[0,1,1,2,3][k];for(let i=1;i<=R;i++)for(const [a,b] of k===2?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1]])P(a*i,b*i,c);if(k===4)for(const [a,b] of[[1,1],[1,-1],[-1,1],[-1,-1]])P(a,b,popHex(c,-.25));P(0,0,k?L:c);});}
let popT={};const pops=[];
const popTex=(sh,t,c)=>popT[sh+t+c]||(popT[sh+t+c]=gpu.texFrom(sh==='t'?twArt(t,c):popArt(sh,t,c)));
// 한 번에 터뜨리지 않고 반 초 남짓 퐁퐁 이어 나온다. 방향은 위쪽 부채꼴을 고르게 나눠 한쪽에 몰리지 않는다
function joy(x,y,k,amt=1){const J=JOY[k]||JOY.gift,R=Math.random,[a,b,n,s]=J.mix.map(q=>Math.round(q*amt)),bag=[];for(let i=0;i<a;i++)bag.push('H');for(let i=0;i<b;i++)bag.push('h');for(let i=0;i<n;i++)bag.push(i%3===2?'m':'n');for(let i=bag.length-1;i>0;i--){const j=R()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]];}
  const swap=R()<.35,col=()=>{const q=R(),c=J.h;return c[q<.58?(swap&&c[1]?1:0):q<.88?(swap?0:Math.min(1,c.length-1)):c.length-1];},N=bag.length;
  bag.forEach((sh,i)=>{const u=((i*.618+.13)%1-.5)*2.7+(R()-.5)*.2,v=(1.5+R()*1.5)*J.v;pops.push({sh,x,y,vx:Math.sin(u)*v*1.15,vy:-Math.cos(u)*v,c:sh==='n'||sh==='m'?J.n[R()*J.n.length|0]:col(),w:-(i/N*30+R()*4)|0,t:0,L:(sh==='H'?118:sh==='h'?96:124)+R()*34,b:R()*6.28,o:R()<.5?-.6:.6,J});});
  for(let i=0;i<s;i++){const u=R()*6.28,d=8+Math.sqrt(R())*30;pops.push({sh:'t',x:x+Math.cos(u)*d*1.25,y:y-6+Math.sin(u)*d*.85,vx:0,vy:-.05,c:J.s,w:-(R()*80)|0,t:0,L:26+R()*20,z:R()<.4?4:3,x2:R()<.35,J});}
  while(pops.length>150)pops.shift();}
function stepPops(){for(let i=pops.length-1;i>=0;i--){const p=pops[i];if(p.w<0){p.w++;continue;}const J=p.J;p.t++;if(p.sh!=='t'){p.vx*=.945;p.vy=p.vy*.945-J.up*.055*(p.sh==='H'?.85:1);p.x+=p.vx+Math.cos(p.b+p.t*J.hz)*J.sw*.42*Math.min(1,p.t/30);p.y+=p.vy+(J.hop&&p.sh!=='n'?Math.sin(p.t*.2+p.b)*.28:0);}else p.y+=p.vy;if(p.t>p.L)pops.splice(i,1);}}
function drawPops(){const e=Math.max(8,(Snd.beat?.()||.3)*60);for(const p of pops){if(p.w<0)continue;let sh=p.sh,t,c=p.c;
    if(sh==='t'){const u=p.t/p.L,k=Math.round(Math.sin(u*3.1416)*p.z);t=k<=0?0:k===3&&p.x2?2:k;}
    else{const left=p.L-p.t;if(left<12||p.t<3){sh='t';t=left<5?0:left<9||p.t<3?1:3;}else{if(sh==='H'&&(left<20||p.t<6))sh='h';t=sh==='n'||sh==='m'?Math.round((frameN%(e*4)<e*2?-1:1)*1.1+p.o):Math.round(Math.sin(p.b+p.t*p.J.hz)*1.5+p.o);t=Math.max(-2,Math.min(2,t));}}
    const N=sh==='t'?7:POPSH[sh][0];gpu.sprite(popTex(sh,t,c),X(p.x),Y(p.y),N*SC,N*SC,{mid:1});}}
