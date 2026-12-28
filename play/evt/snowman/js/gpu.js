// ───────── WebGL2 파우더 엔진 ─────────
// S(RGBA8UI): r=재료 g=무늬/자람 b=수명 a=깃발(2:꺼지지 않음 4:찌릿 8:기름진 흙 16:다 탄 숯)
// V(RGBA16I): x=액체의 양(255=한 칸 가득, 넘치면 압력) y=가로 속도 z=세로 속도
// 가루는 2×2 블록 교환, 액체는 이웃 두 칸끼리 양과 속도를 주고받는다. 열·빛은 4×4칸마다 한 칸.
const GPU=(cv)=>{
 // W,H: 계산하는 창의 크기. BW,BH: 저장해 둔 땅 전체. ox,oy: 창이 놓인 자리. 창 밖은 멈춰서 기다린다
 let gl,W=768,H=512,BW=0,BH=0,ox=0,oy=0,B={},P={},cur=0,st=[],heat=[],light=[],chg=[],emitT,wallT,palT,frame=0,hc=0,lc=0,cc=0;
 const N=NCELL,m=MAT;
 const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;precision highp isampler2D;precision highp sampler2D;
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float rnd(ivec2 p,uint k){return float(pcg(uint(p.x)+pcg(uint(p.y)+pcg(k)))>>8u)/16777216.;}
const int DENS[${N}]=int[${N}](${DENS.slice(0,N).join(',')});
bool isLiq(uint m){return m==4u||m==22u||m==35u;}bool isGas(uint m){return m==7u||m==11u||m==12u||m==32u;}
bool isPow(uint m){return m==3u||m==5u||m==10u||m==13u||m==17u||m==19u||m==28u||m==31u||m==37u||m==41u;}
bool isE(uint m){return m==0u||m==7u||m==12u||m==32u;}
bool isCloud(uint m){return m==25u||m==26u||m==39u||m==40u;}bool open_(uint m){return m==0u||isGas(m);}
bool isCond(uint m){return m==4u||m==22u||m==18u||m==27u||m==46u;}
bool rig(uint m){return m==2u||m==6u||m==23u||m==36u||m==38u;}
`;
 const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
 const OUT2=`layout(location=0) out uvec4 o;layout(location=1) out ivec4 ov;\n`;
 // ── 1. 가루와 기체 ──
 const MOVE=HEAD+OUT2+`uniform usampler2D S;uniform isampler2D V;uniform ivec2 off,size;uniform uint seed;
int dn(uvec4 c){return DENS[c.r];}bool mob(uvec4 c){return DENS[c.r]<255;}
bool heavy(uvec4 a,uvec4 b){return mob(a)&&mob(b)&&dn(a)>dn(b)&&!(isLiq(a.r)&&isE(b.r));}
float rate(uvec4 a,uvec4 b){if(isGas(b.r))return a.r==0u?(b.r==7u?.13:.3):.8;if(a.r==5u||a.r==31u)return b.r==0u?.4:.12;if(a.r==17u)return b.r==0u?.22:.1;if(a.r==10u||a.r==19u)return .6;if(isLiq(b.r))return isLiq(a.r)?.15:.38;return .86;}
void sw(inout uvec4 a,inout uvec4 b,inout ivec4 x,inout ivec4 y){uvec4 t=a;a=b;b=t;ivec4 u=x;x=y;y=u;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),b=((p+off)>>1)*2-off;if(b.x<0||b.y<0||b.x+1>=size.x||b.y+1>=size.y){o=texelFetch(S,p,0);ov=texelFetch(V,p,0);return;}
 uvec4 a=texelFetch(S,b,0),c=texelFetch(S,b+ivec2(1,0),0),d=texelFetch(S,b+ivec2(0,1),0),e=texelFetch(S,b+ivec2(1,1),0);
 ivec4 va=texelFetch(V,b,0),vc=texelFetch(V,b+ivec2(1,0),0),vd=texelFetch(V,b+ivec2(0,1),0),ve=texelFetch(V,b+ivec2(1,1),0);
 float r0=rnd(b,seed),r1=rnd(b,seed+7919u),r2=rnd(b,seed+104729u);bool m0=false,m1=false;
 if(heavy(a,d)){if(r0<rate(a,d))sw(a,d,va,vd);m0=true;}
 if(heavy(c,e)){if(r1<rate(c,e))sw(c,e,vc,ve);m1=true;}
 bool lf=r2<.5;
 for(int k=0;k<2;k++){if(m0||m1)break;if(lf==(k==0)){if(!isLiq(a.r)&&heavy(a,e)&&DENS[c.r]<dn(a)&&((a.r!=5u&&a.r!=31u)||r0<.22)&&r1<rate(a,e)){sw(a,e,va,ve);m0=true;}}
  else if(!isLiq(c.r)&&heavy(c,d)&&DENS[a.r]<dn(c)&&((c.r!=5u&&c.r!=31u)||r0<.22)&&r1<rate(c,d)){sw(c,d,vc,vd);m0=true;}}
 if(!m0&&!m1){
  if((isGas(a.r)||isGas(c.r))&&a.r!=c.r&&open_(a.r)&&open_(c.r)&&r2<.35)sw(a,c,va,vc);
  if((isGas(d.r)||isGas(e.r))&&d.r!=e.r&&open_(d.r)&&open_(e.r)&&r1<.2)sw(d,e,vd,ve);}
 ivec2 q=p-b;if(q.y==0){if(q.x==0){o=a;ov=va;}else{o=c;ov=vc;}}else{if(q.x==0){o=d;ov=vd;}else{o=e;ov=ve;}}}`;
 // ── 2. 액체: 양·압력·속도 ──
 const LIQ=HEAD+OUT2+`uniform usampler2D S;uniform isampler2D V;uniform ivec2 size;uniform int axis,ph;uniform uint seed;
const int F=255,C=1,LIM=900;
int stable(int t){if(t<=F)return t;if(t<2*F+C)return (F*F+t*C)/(F+C);return (t+C)/2;}
bool sup(ivec2 q){q.y+=1;if(q.y>=size.y)return true;uint u=texelFetch(S,q,0).r;if(isLiq(u))return texelFetch(V,q,0).x>=165;return !isE(u);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);uvec4 sp=texelFetch(S,p,0);ivec4 vp=texelFetch(V,p,0);o=sp;ov=vp;
 int i=(axis==0?p.x:p.y)+ph;bool isA=(i&1)==0;ivec2 dd=axis==0?ivec2(1,0):ivec2(0,1),qn=isA?p+dd:p-dd;if(qn.x<0||qn.y<0||qn.x>=size.x||qn.y>=size.y)return;
 uvec4 sq=texelFetch(S,qn,0);if(!isLiq(sp.r)&&!isLiq(sq.r))return;ivec4 vq=texelFetch(V,qn,0);
 uvec4 sa=isA?sp:sq,sb=isA?sq:sp;ivec4 va=isA?vp:vq,vb=isA?vq:vp;ivec2 A=isA?p:qn,B=isA?qn:p;bool la=isLiq(sa.r),lb=isLiq(sb.r);
 if((la&&lb&&sa.r!=sb.r)||(la&&!lb&&!isE(sb.r))||(lb&&!la&&!isE(sa.r))){ // 벽: 부딪힌 속도는 조금 되튄다
  if(isLiq(sp.r)){int s=axis==0?ov.y:ov.z;if(isA?s>0:s<0)s=axis==0?-s/3:(isA?s:0);if(axis==0)ov.y=s;else ov.z=s;}return;}
 uint mt=la?sa.r:sb.r;bool th=mt==22u||mt==35u;if(!la)va=ivec4(0);if(!lb)vb=ivec4(0);int a=va.x,b=vb.x,q=0;float r=rnd(A,seed);
 if(axis==1){int w=(va.z*a+vb.z*b)/max(a+b,1);
  if(w<-24&&b>0){q=-min(b,(b*min(-w,256))/256+(r<.5?1:0));q=max(q,a-F);q=min(q,0);}
  else{q=stable(a+b)-b;if(q<0)q=-((-q+1)/2);if(th&&r<.6)q=0;}
 }else{int df=a-b,don=max(a,b),base=0,acc=0;bool s=df>0?sup(A):sup(B);
  if(abs(df)>=3&&(s||don>F+8)&&!(min(a,b)==0&&don<34)){base=(df*7)/16;if(base==0)base=df>0?1:-1;acc=clamp(df/5,-34,34);}
  int w=(va.y*a+vb.y*b)/max(a+b,1);int inr=(w*(w>0?a:b))/420;int dn_=w>0?a:b,rc=w>0?b:a,cap=rc>=F?20+max(0,dn_-rc)/3:max(dn_/4,(dn_-rc)*2/5);inr=clamp(inr,-cap,cap);if(min(a,b)==0&&don<34)inr=0;q=base+inr;if(th){q/=5;acc/=6;}
  va.y+=acc;vb.y+=acc;}
 q=clamp(q,-b,a);q=clamp(q,a-LIM,LIM-b);int na=a-q,nb=b+q;
 if(q>0)vb.yz=(vb.yz*b+va.yz*q)/max(nb,1);else if(q<0)va.yz=(va.yz*a-vb.yz*q)/max(na,1);
 int n=isA?na:nb;if(n>0){uvec4 src=la?sa:sb;if(la&&lb)src=sp;o=uvec4(mt,src.g,0u,src.a&22u);ov=ivec4(n,clamp(isA?va.yz:vb.yz,-600,600),0);}else{o=uvec4(0);ov=ivec4(0);}}`;
 // ── 3. 찌릿: 구리·물·전구를 타고 흐르고, 번개는 하늘에서 지그재그로 내려온다 ──
 const CHG=HEAD+`uniform usampler2D S,C;uniform ivec2 size;uniform uint seed,slot;out uvec4 o;
uvec4 C_(ivec2 q){return texelFetch(C,clamp(q,ivec2(0),size-1),0);}uint S_(ivec2 q){return texelFetch(S,clamp(q,ivec2(0),size-1),0).r;}
void chg_(){ivec2 p=ivec2(gl_FragCoord.xy);uvec4 c=C_(p);if(c.r>0u){c.r--;if(c.r==0u)c.g=0u;o=c;return;}o=uvec4(0);uint m=S_(p);
 if(m==26u&&rnd(p,seed)<.0000085){o=uvec4(64,255,0,0);return;}
 if(isCond(m)){uint g=0u;for(int i=0;i<4;i++){ivec2 q=p+ivec2(i<2?i*2-1:0,i<2?0:i*2-5);uvec4 n=C_(q);if(n.r>14u&&n.g>g)g=n.g;}if(g>1u)o=uvec4(18,g-(rnd(p,seed)<.45?1u:0u),0,0);return;}
 if(m==0u||isGas(m)||isCloud(m)){int dx=int(floor(rnd(ivec2(p.y>>1,int(slot)),91u)*3.))-1;ivec2 q=p+ivec2(dx,-1);uvec4 n=C_(q);uint u=S_(q);if(n.r>14u&&n.g>1u&&(u==0u||isGas(u)||isCloud(u)))o=uvec4(64,n.g-1u,0,0);}}
// b: 받침. 흙·바위처럼 제자리에 굳은 것과 창 가장자리가 255이고, 처음부터 있던 단단한 것(128)은 이웃에서 하나씩 줄여 받는다. 0이 되면 떨어진다
void main(){chg_();ivec2 p=ivec2(gl_FragCoord.xy);uvec4 s=texelFetch(S,p,0);uint b=0u;if(p.x<1||p.y<1||p.x>=size.x-1||p.y>=size.y-1)b=255u;
 else if(rig(s.r)&&(s.a&128u)!=0u){uint mx=max(max(C_(p+ivec2(1,0)).b,C_(p-ivec2(1,0)).b),max(C_(p+ivec2(0,1)).b,C_(p-ivec2(0,1)).b));b=mx>0u?mx-1u:0u;}
 else if(DENS[s.r]>=255)b=255u;o.b=b;}`;
// 떨어지는 덩어리: 처음부터 땅에 있던 단단한 것(표시 128)이 받침(전하 그림의 b)을 잃으면 세로줄째 한 칸씩 내려온다.
// 맨 아래에서 밀려난 물·공기는 줄의 맨 위로 올라가고, 높이 떨어져 닿으면 아래쪽부터 부서진다(돌·유리→모래, 얼음→눈, 수정→소금)
const FALL=HEAD+OUT2+`uniform usampler2D S,C;uniform isampler2D V;uniform ivec2 size;uniform uint seed;
const int LIM=48;
bool nat(uvec4 s){return rig(s.r)&&(s.a&128u)!=0u;}
bool loose(ivec2 q){return nat(texelFetch(S,q,0))&&texelFetch(C,q,0).b==0u;}
bool soft(uint m){return m==15u||m==49u||m==47u||m==30u||m==44u||m==13u||m==17u;}
bool thru(uint m){return m==0u||isGas(m)||isCloud(m)||isLiq(m)||m==28u||soft(m);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);uvec4 c=texelFetch(S,p,0);ivec4 v=texelFetch(V,p,0);o=c;ov=v;
 if(p.x<1||p.y<1||p.x>=size.x-1||p.y>=size.y-1)return;ivec2 u=p-ivec2(0,1);
 if(nat(c)){if(texelFetch(C,p,0).b!=0u){if(v.z!=0)ov=ivec4(0);return;}
  int k=0;bool can=false;uvec4 bot=uvec4(0);ivec4 vb=ivec4(0);
  for(int i=1;i<=LIM;i++){ivec2 q=p+ivec2(0,i);if(q.y>=size.y-1)break;uvec4 s=texelFetch(S,q,0);if(nat(s)&&texelFetch(C,q,0).b==0u)continue;k=i;if(thru(s.r)){can=true;bot=s;vb=texelFetch(V,q,0);}break;}
  if(can){if(u.y>=1&&k<LIM&&loose(u)){o=texelFetch(S,u,0);ov=texelFetch(V,u,0);ov.z=min(ov.z+1,90);}else if(soft(bot.r)){o=uvec4(0);ov=ivec4(0);}else{o=bot;ov=vb;}}
  else{if(v.z>=6&&k>0&&c.r!=36u){float pr=(.8*exp(-float(k-1)*.4)+.05)*clamp(float(v.z)/16.,.5,1.3)*(c.r==2u?.7:1.);
    if(rnd(p/3,seed)*.65+rnd(p,seed+3u)*.35<pr){o=uvec4(c.r==6u?5u:c.r==38u?37u:3u,c.g,0u,128u);ov=ivec4(0);return;}}ov=ivec4(0);}
 }else if(thru(c.r)&&u.y>=1&&loose(u)){o=texelFetch(S,u,0);ov=texelFetch(V,u,0);ov.z=min(ov.z+1,90);}}`;

 // ── 4. 반응 + 붓 ──
 const REACT=HEAD+OUT2+`uniform usampler2D S,HT,C;uniform isampler2D V;uniform ivec2 size;uniform uint seed;uniform vec4 seg[6];uniform vec4 br[6];uniform vec4 body;uniform float eat,shed,snowf;uniform vec4 imp;
uvec4 at(ivec2 q){return texelFetch(S,clamp(q,ivec2(0),size-1),0);}
ivec4 nv;
uvec4 mk(uint m,float r){uint l=m==7u?uint(12.+r*30.):m==12u?uint(120.+r*130.):m==9u?255u:m==14u?6u:m==32u?uint(9.+r*9.):isCloud(m)?uint(200.+r*55.):m==29u?uint(200.+r*55.):0u;nv=ivec4(0);if(isLiq(m))nv.x=255;if(m==11u)nv.x=110;return uvec4(m,uint(r*255.),l,0u);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);uvec4 c=at(p);nv=texelFetch(V,p,0);uint m=c.r;float r=rnd(p,seed),r2=rnd(p,seed+31337u),r3=rnd(p,seed+777u);
 uvec4 ht=texelFetch(HT,p>>2,0);float T=float(ht.r*256u+ht.g)*(1200./65535.)-100.;uvec4 cg=texelFetch(C,p,0);bool hot=cg.r>14u;c.a&=~4u;
 int nf=0;uvec4 Q[4];Q[0]=at(p+ivec2(-1,0));Q[1]=at(p+ivec2(1,0));Q[2]=at(p+ivec2(0,-1));Q[3]=at(p+ivec2(0,1));
 uint n=Q[int(r3*3.999)].r; // 이번에 만난 이웃
 for(int i=0;i<4;i++){if(Q[i].r==7u||Q[i].r==9u||Q[i].r==35u)nf++;}
 uvec4 X=at(p+ivec2(floor((rnd(p,seed+5u)-.5)*13.),floor((rnd(p,seed+6u)-.5)*13.)));bool blast=X.r==32u;
 bool ever=(c.a&2u)!=0u;
 if(m==1u){if(n==4u&&r<.0011)c=mk(20u,r2);if(blast&&r<.16)c=mk(0u,0.);}
 else if(m==2u){if(n==7u&&T>60.&&r<.003)c=mk(35u,r2);} // 돌이 불에 오래 닿으면 녹아 흐른다
 else if(m==3u){if(n==4u&&!open_(Q[3].r)&&!isLiq(Q[3].r)&&r<.004)c=mk(21u,r2);else if(((n==7u||n==35u)&&r<.03)||T>250.&&r<.03)c=mk(23u,r2);if(texelFetch(C,clamp(p-ivec2(0,1),ivec2(0),size-1),0).r>40u&&open_(Q[2].r))c=mk(23u,r2);}
 else if(m==21u){bool w=false;for(int i=0;i<4;i++)if(Q[i].r==4u||Q[i].r==21u)w=true;bool hold=false;for(int i=0;i<4;i++)if(DENS[Q[i].r]>=255||(i==3&&isPow(Q[i].r)))hold=true;if(!hold)c=mk(3u,r2);else if(T>60.&&r<.03)c=mk(3u,r2);if((n==7u)&&r<.02)c=mk(23u,r2);if(blast&&r<.3)c=mk(3u,r2);}
 else if(m==5u){bool land=(c.a&64u)!=0u&&!open_(Q[3].r); // 하늘에서 내린 눈송이(64)는 쌓인 눈 위에서는 사라져, 눈밭이 한없이 두꺼워지지 않고 파인 자리만 다시 덮인다
  if(land&&Q[3].r==5u&&r<.4)c=mk(0u,0.);else{if(land)c.a&=~64u;if(n==4u&&r<.05)c=mk(22u,r2);else if(n==37u&&r<.15)c=mk(22u,r2);else if(n==11u&&r<.04)c=mk(25u,r2);else if(n==19u&&r<.12)c=mk(31u,r2);else if(n==40u&&r<.25){c.a|=8u;c.g=Q[int(r3*3.999)].g;}else if(T>6.&&r<(T-4.)*.0009+float(nf)*.02){c=mk(4u,r2);nv.x=150;}}} // 무지개에 닿은 눈은 그 빛깔로 물든다
 else if(m==19u){if(n==5u&&r<.12)c=mk(31u,r2);else if(n==10u&&r<.1)c=mk(28u,r2);else if((n==14u||n==49u||n==42u)&&r<.06)c=mk(0u,0.);}
 else if(m==10u){if(n==19u&&r<.1)c=mk(28u,r2);else if((c.a&16u)==0u&&((nf>0&&r<.05)||T>280.&&r<.01))c=mk(9u,r2);} // 16: 다 탄 숯은 다시 붙지 않는다
 else if(m==6u){if(T>8.&&r<(T-6.)*.0006+float(nf)*.012)c=mk(4u,r2);else if(n==37u&&r<.05)c=mk(4u,r2);else if(blast&&r<.3)c=mk(5u,r2);} // 얼음은 펑 소리에 눈으로 부서진다
 else if(m==22u){if(n==37u&&r<.1){int v=nv.x;c=mk(4u,r2);nv.x=v;}else if(T<-1.&&r<.006)c=mk(6u,r2);else if(T>5.5&&r<(T-4.)*.0011+float(nf)*.03){int v=nv.x;c=mk(4u,r2);nv.x=v;}else if(nv.x<20&&r<.02)c=mk(0u,0.);}
 else if(m==4u){int v=nv.x;if((T>98.&&r<.05)||(nf>0&&r<.2)){c=mk(11u,r2);nv.x=min(v,255);}else if(T<-7.&&v>150&&r<.02)c=mk(6u,r2);else if(v<7&&r<.03)c=mk(0u,0.);
  else{if(T>30.)c.a|=16u;else if(T<24.)c.a&=~16u;}} // 데워진 물(16)은 옥빛이 돈다
 else if(m==11u){if((n==6u||n==44u)&&T<14.&&r<.3)c=mk(44u,r2);else if(n==5u&&r<.03)c=mk(25u,r2);else if(n==25u&&r<.05)c=mk(26u,r2);else if(nv.x==0){if(r<.015)c=mk(0u,0.);}else if(T<60.&&r<.0035){int v=nv.x;c=mk(4u,r2);nv.x=max(v,60);}} // 부피 0인 김은 온천의 김: 물이 되지 않고 흩어진다
 else if(m==25u){if(n==11u&&r<.03)c=mk(26u,r2);else if((n==7u||T>30.)&&r<.08){uint l=c.b;c=mk(39u,r2);c.b=l;}else if(r<.16){if(c.b<2u)c=mk(0u,0.);else c.b--;}}
 else if(m==39u){if(n==11u&&r<.03)c=mk(26u,r2);else if(n==19u&&r<.25){c=mk(40u,r2);c.g=uint(fract(float(p.y)/9.)*255.);}else if(T<-2.&&r<.03){uint l=c.b;c=mk(25u,r2);c.b=l;}else if(r<.13){if(c.b<2u)c=mk(0u,0.);else c.b--;}}
 else if(m==40u){if(r<.06){if(c.b<2u)c=mk(0u,0.);else c.b--;}}
 else if(m==26u){if(r<.12){if(c.b<2u)c=mk(0u,0.);else c.b--;}}
 else if(m==7u){bool w=false;for(int i=0;i<4;i++)if(Q[i].r==4u||Q[i].r==22u)w=true;if(w&&r<.5)c=mk(12u,r2);else{if(n==18u||n==46u)c.a|=8u;else if(n==37u)c.a|=16u;else if(n==19u||n==38u)c.a|=32u;else if(n==7u&&r2<.6)c.a|=Q[int(r3*3.999)].a&56u; // 구리에 닿은 불은 풀빛, 소금은 노랑, 별가루는 보랏빛으로 탄다
  if(r<.8)c.b=c.b>0u?c.b-1u:0u;if(c.b<2u){if(r2<.3)c=mk(12u,r3);else c=mk(0u,0.);}}}
 else if(m==12u){if(r<.7)c.b=c.b>0u?c.b-1u:0u;if(c.b<2u)c=mk(0u,0.);}
 else if(m==8u){if((c.a&64u)!=0u){uint t=Q[2].r;if(t==8u||(c.b>0u&&t!=0u&&!isLiq(t)&&!isGas(t)&&r<.03)||(c.b==0u&&r<.012))c.a&=~64u;}
  if((nf>0&&r<.035*float(nf))||(T>260.&&r<.01)||(hot&&r<.12))c=mk(9u,r2);else if((n==17u&&r<.05)||(n==29u&&r<.012))c=mk(29u,r2);else if(blast&&r<.05)c=mk(9u,r2);}
 else if(m==9u){if(!ever){if((n==4u||n==22u)&&r<.1)c=mk(10u,r2);else{if(r<.17)c.b=c.b>0u?c.b-1u:0u;if(c.b<130u){c=mk(r2<.8?10u:0u,r3);c.a=16u;}}}}
 else if(m==13u){if(n==4u&&r<.07){c=mk(14u,r2);bool rich=false;for(int y=0;y<4;y++)if((at(p+ivec2(int(r2*5.)-2,y)).a&8u)!=0u)rich=true;c.g=uint((rich?34.:15.)+r3*24.);}else if(nf>0&&r<.1)c=mk(7u,r2);else if(Q[3].r==1u&&open_(Q[2].r)&&r<.006){bool rich=(Q[3].a&8u)!=0u;c=mk(49u,r2);c.g=rich?11u:6u;}}
 else if(m==17u){if(n==8u&&r<.05)c=mk(29u,r2);else if(nf>0&&r<.1)c=mk(7u,r2);else if(n==4u&&r<.02){if(r2<.22){c=mk(47u,r2);c.g=uint(6.+r3*12.);c.b=6u;}else c=mk(0u,0.);}else if(r<.00002)c=mk(0u,0.);}
 else if(m==14u){if((nf>0&&r<.09)||(T>180.&&r<.05)||(hot&&r<.2))c=mk(7u,r2);else if(n==19u&&r<.07){c=mk(15u,r2);c.g=uint(r3*255.);}else{ // 별가루가 닿은 덩굴에는 꽃이 핀다
  if(c.b>0u&&c.g>0u&&r<.55)c.b--;if(n==4u&&c.b==0u&&r<.0035){c.g=uint(10.+r3*16.);c.b=6u;}}}
 else if(m==15u){if((nf>0&&r<.1)||(T>180.&&r<.05))c=mk(7u,r2);}
 else if(m==20u){if((nf>0&&r<.02)||(T>130.&&r<.04))c=mk(24u,r2);else if(n==22u&&r<.03)c=mk(48u,r2);if(blast&&r<.1)c=mk(0u,0.);}
 else if(m==24u){if(blast&&r<.22)c=mk(3u,r2);}
 else if(m==48u){if((nf>0&&r<.05)||(T>70.&&r<.02)||(blast&&r<.3))c=mk(22u,r2);} // 젤리는 뜨거우면 녹고, 펑 소리에 철퍼덕 퍼진다
 else if(m==38u){if(blast&&r<.22)c=mk(37u,r2);else if(hot)c.b=255u;else if(c.b>0u&&r<.3)c.b--;} // 수정은 찌릿하면 한동안 환하게 빛난다
 else if(m==23u){if(n==18u&&r<.004)c=mk(27u,r2);else if(n==9u&&r<.04)c=mk(45u,r2);else if(blast&&r<.25)c=mk(3u,r2);} // 유리는 펑 소리에 모래로 깨진다
 else if(m==18u){if((n==7u||n==35u)&&r<.03){c=mk(46u,r2);c.g=1u;}}
 else if(m==27u){if(hot)c.b=255u;else if(c.b>0u&&r<.55)c.b--;}
 else if(m==28u){bool b=hot||n==7u||n==9u||n==32u||n==35u||T>175.;uvec4 y=at(p+ivec2(int(r2*5.)-2,int(rnd(p,seed+9u)*5.)-2));if((b&&r<.5)||(y.r==32u&&r<.8)){c=mk(32u,r2);}}
 else if(m==32u){if(c.b<2u){if(r2<.08)c=mk(7u,r3);else if(r2<.4)c=mk(12u,r3);else c=mk(0u,0.);}else c.b--;}
 else if(m==29u){if((nf>0&&r<.1)||(T>180.&&r<.05))c=mk(7u,r2);else if(n==37u&&r<.1)c=mk(0u,0.);else{bool wd=false;for(int i=0;i<4;i++)if(Q[i].r==8u)wd=true;if(!wd&&r<.05){if(c.b<2u)c=mk(1u,r2);else c.b--;}
   if(n==4u&&(open_(Q[2].r)||isLiq(Q[2].r))&&r<.012&&at(p+ivec2(int(r2*7.)-3,-1)).r!=30u&&at(p+ivec2(int(r3*7.)-3,-2)).r!=30u&&at(p+ivec2(1,0)).r!=30u&&at(p-ivec2(1,0)).r!=30u&&at(p+ivec2(2,-1)).r!=30u&&at(p+ivec2(-2,-1)).r!=30u){c=mk(30u,r2);c.g=uint(4.+r3*7.);c.b=6u;}}}
 else if(m==30u){if((nf>0&&r<.1)||(T>180.&&r<.05))c=mk(7u,r2);else if(c.g<32u&&c.b>0u&&r<.4)c.b--;}
 // ── 새 재료들 ──
 else if(m==35u){int v=nv.x;bool wq=false,aq=false;for(int i=0;i<4;i++){uint q=Q[i].r;if(q==4u||q==22u)wq=true;if(q==0u||q==12u)aq=true;}
  if(wq&&r<.5)c=mk(36u,r2);else if(!ever&&((aq&&r<.0016)||r<.00012))c=mk(2u,r2);else if(v<14&&r<.05)c=mk(0u,0.);} // 용암: 물을 만나면 흑요석, 공기에 닿은 겉부터 식어 돌이 된다
 else if(m==37u){if(n==4u&&r<.04){uint bl=Q[3].r;bool cs=bl!=0u&&!isLiq(bl)&&!isGas(bl)&&!isCloud(bl);for(int i=0;i<4;i++)if(Q[i].r==38u)cs=true;if(cs&&r2<.8)c=mk(38u,r3);else c=mk(0u,0.);}else if((n==5u||n==6u||n==22u)&&r<.03)c=mk(0u,0.);}
 else if(m==41u){if(n==4u&&DENS[Q[3].r]>=255&&r<.06){bool rich=false;for(int y=1;y<4;y++)if((at(p+ivec2(int(r2*5.)-2,y)).a&8u)!=0u)rich=true;c=mk(8u,r2);c.a=64u;c.b=uint((rich?22.:12.)+r3*9.);}else if(nf>0&&r<.1)c=mk(7u,r2);}
 else if(m==42u){if((nf>0&&r<.1)||(T>180.&&r<.05)||(hot&&r<.2))c=mk(7u,r2);else if(n==19u&&r<.03){c=mk(15u,r2);c.g=uint(r3*255.);}else if(n==29u&&r<.02)c=mk(29u,r2);else{bool lone=true;for(int i=0;i<4;i++)if(Q[i].r==42u||Q[i].r==8u||Q[i].r==15u)lone=false;if(lone&&r<.02)c=mk(0u,0.);}}
 else if(m==43u){if((nf>0&&r<.1)||(T>180.&&r<.05))c=mk(7u,r2);else{bool st=false;for(int i=0;i<4;i++)if(Q[i].r==2u||Q[i].r==16u||Q[i].r==36u||Q[i].r==43u)st=true;if(!st&&r<.05)c=mk(0u,0.);}}
 else if(m==44u){if(T>4.&&r<(T-2.)*.002+float(nf)*.06){c=mk(4u,r2);nv.x=90;}else if(n==19u&&r<.1)c=mk(31u,r2);}
 else if(m==46u){bool ab=Q[2].r!=0u&&!isGas(Q[2].r)&&!isCloud(Q[2].r)&&DENS[Q[2].r]<255;
  if(hot&&c.b<160u)c.b=255u;else if(c.g!=0u&&ab){c.b=255u;c.g=0u;}else{if(!ab)c.g=1u;c.b=c.b>12u?c.b-12u:0u;}} // 종: 위에 무언가 내려앉는 순간 한 번 울린다
 else if(m==47u){bool wn=false;for(int i=0;i<4;i++)if(Q[i].r==4u)wn=true;if(nf>0&&r<.1)c=mk(0u,0.);else if(!wn&&r<.015)c=mk(0u,0.);else{if(c.b>0u&&r<.5)c.b--;if(c.b==0u&&Q[2].r==4u&&r<.0006){c.g=uint(3.+r3*6.);c.b=6u;}}}
 else if(m==49u){if((nf>0&&r<.1)||(T>180.&&r<.05)||(hot&&r<.2))c=mk(7u,r2);else if(n==19u&&r<.04){c=mk(15u,r2);c.g=uint(r3*255.);}else if(Q[3].r!=1u&&Q[3].r!=20u&&Q[3].r!=49u&&r<.1)c=mk(0u,0.);else if(n==4u&&c.g<6u&&r<.05)c.g=8u;}
 // 빈 곳에 자라나는 것들
 if(m==0u||(m==4u&&r<.3)){int dx=int(floor(rnd(p,seed/9u)*3.))-1;uvec4 q=at(p+ivec2(dx,1)),u=Q[3];
  if(m==0u&&p.y==0&&r<snowf){c=mk(5u,r2);c.a=64u;}
  else if(m==0u&&q.r==9u&&r<.035)c=mk(7u,r2);
  else if(q.r==14u&&q.b>0u&&q.g>1u&&r<.15){if(q.g<4u){c=mk(15u,r2);}else{c=mk(14u,r2);c.g=q.g-1u-(r3<.2?1u:0u);}}
  else if(u.r==30u&&u.g<32u&&u.b>0u&&r<.25){c=mk(30u,.5);if(u.g<2u){c.g=255u;}else{c.g=u.g-1u;c.b=6u;}}
  else if(m==4u&&u.r==30u){}
  else if(m==0u&&Q[2].r==25u&&r<.0035)c=mk(5u,r2);
  else if(m==0u&&Q[2].r==39u&&r<.006){c=mk(4u,r2);nv.x=140;}
  else if(m==0u&&u.r==35u&&r<.0007)c=mk(r2<.85?7u:12u,r3);
  else if(u.r==8u&&(u.a&64u)!=0u&&u.b>0u&&r<(m==0u?.07:.23)){c=mk(8u,r2);c.a=64u;c.b=u.b-1u;}
  else if(Q[0].r==8u&&(Q[0].a&64u)!=0u&&Q[0].b>1u&&at(p+ivec2(0,1)).r!=0u&&!isLiq(at(p+ivec2(0,1)).r))c=mk(8u,r2);
  else if(m==0u&&((Q[0].r==8u&&(Q[0].a&64u)!=0u&&Q[0].b==0u)||(Q[1].r==8u&&(Q[1].a&64u)!=0u&&Q[1].b==0u)||(u.r==8u&&(u.a&64u)!=0u&&u.b==0u))&&r<.2){c=mk(42u,r2);c.g=uint(7.+r3*3.5);}
  else if(m==0u&&Q[int(r3*3.999)].r==42u&&Q[int(r3*3.999)].g>1u&&r<.16){int k=int(r3*3.999);uint g=Q[k].g-1u;if(k>=2&&g>0u)g--;if(r2<.3&&g>0u)g--;if(rnd(p,seed+17u)<.05){c=mk(15u,r2);c.g=uint(rnd(p,seed+3u)*255.);}else{c=mk(42u,r2);c.g=g;}}
  else if(m==0u&&(X.r==4u||(X.r==43u&&X.g>0u))&&(Q[0].r==2u||Q[1].r==2u||Q[2].r==2u||Q[3].r==2u)&&r<.03){uint g=X.r==4u?7u:X.g-1u;c=mk(43u,r2);c.g=g;}
  else if((u.r==1u||u.r==20u)&&((X.r==49u&&X.g>0u&&r<.2)||(X.r==13u&&r<.06))){c=mk(49u,r2);c.g=X.r==13u?7u:X.g-1u;} // 풀은 씨앗 둘레의 맨흙에서 돋아 옆으로 번진다
  else if(m==0u&&u.r==49u&&u.g>3u&&(at(p+ivec2(0,2)).r==1u||at(p+ivec2(0,2)).r==20u)&&r<.004){c=mk(49u,r2);c.g=0u;}
  else if(m==4u&&u.r==47u&&u.b>0u&&u.g>1u){c=mk(47u,r2);c.g=u.g-1u;c.b=6u;}
  else if(m==4u&&Q[2].r==47u&&Q[2].b>0u&&Q[2].g>1u){c=mk(47u,r2);c.g=Q[2].g-1u;c.b=6u;} // 물 위에 뜬 홀씨에서는 아래로 뿌리를 내린다
  else if(m==0u){ivec2 k=ivec2(int(r2*7.)-3,int(r3*3.));if(k.x*k.x*4+k.y*k.y*9<=40&&r<.3){uvec4 y=at(p+k);if(y.r==30u&&y.g==255u){c=mk(30u,r2);c.g=200u+uint(r3*40.);}}
   ivec2 z=ivec2(int(r2*3.)-1,int(r3*3.)-1);uvec4 y=at(p+z);if(y.r==15u&&y.b==0u&&y.g<90u&&abs(z.x)+abs(z.y)==1&&r<.05){c=mk(15u,.5);c.g=100u;c.b=9u;}}}
 // 액체의 관성, 떨어짐, 튐
 if(isLiq(c.r)){bool air=isE(Q[3].r),top=isE(Q[2].r);if(nv.z<0)nv.z=min(nv.z+15,0);else if(air)nv.z=min(nv.z+13,460);
  else if(nv.z>0){if(nv.z>150&&top&&r<.34&&c.r==4u){nv.y+=int((r2-.5)*float(nv.z)*1.3);nv.z=-int(float(nv.z)*(.22+r3*.3));}else nv.z=0;}
  nv.y=int(float(nv.y)*(c.r==22u||c.r==35u?.8:air?.995:.945));
  if(blast&&c.r==4u&&r<.5){nv.z-=230;nv.y+=int((r2-.5)*400.);}
  if(imp.z>0.){vec2 d=vec2(p)+.5-imp.xy;float l=length(d);if(l<imp.z){nv.y+=int(d.x/max(l,1.)*abs(imp.w)*(r2+.3));if(top||r<.4)nv.z-=int(abs(imp.w)*(1.-l/imp.z)*(r3+.2)*1.4);}}
  nv.yz=clamp(nv.yz,-600,600);}
 // 붓
 if(m==0u&&c.r==0u&&Q[3].r==4u&&(Q[3].a&16u)!=0u&&r<.01){c=mk(11u,r2);nv.x=0;} // 데워진 물 위로 김이 오른다. 물은 줄지 않는다
 vec2 f=vec2(p)+.5;vec2 bq=abs(f-body.xy)-body.zw;bool in_=bq.x<0.&&bq.y<0.;
 for(int i=0;i<6;i++){float R=br[i].x;if(R<=0.)continue;vec2 A=seg[i].xy,D=seg[i].zw-A,G=f-A;float h=clamp(dot(G,D)/max(dot(D,D),1e-4),0.,1.);float d=length(G-D*h);if(d>R)continue;
  if(br[i].y<.5){if(c.r!=0u&&c.r!=16u&&!((c.a&2u)!=0u&&c.r==9u)&&r3<(c.r==2u||c.r==36u?.3:.7))c=mk(0u,0.);}
  else if(br[i].y>2.5){if(c.r==16u&&(c.a&32u)!=0u)c=mk(0u,0.);}
  else if(br[i].y>1.5){if(c.r==1u)c.a|=8u;}
  else if(!in_){uint nm=uint(br[i].z);bool sol=DENS[nm]>=255;float den=isLiq(nm)?.55:nm==40u?1.:isCloud(nm)?.8:nm==46u||nm==45u||nm==48u||nm==36u?.75:.42;if(r3<den&&(c.r==0u||isGas(c.r)||(isLiq(c.r)&&!isLiq(nm)))){c=mk(nm,rnd(p,seed+5u));if(nm==14u||nm==30u){c.g=nm==14u?uint(3.+r2*7.):uint(2.+r2*5.);c.b=6u;if(nm==30u&&!( !open_(Q[3].r)))c.g=200u;}
   else if(nm==47u){c.g=uint(4.+r2*9.);c.b=6u;}else if(nm==46u)c.g=1u;else if(nm==49u)c.g=3u;else if(nm==42u)c.g=0u;
   else if(nm==40u){vec2 nn=dot(D,D)>.01?normalize(vec2(-D.y,D.x)):vec2(0.,-1.);if(nn.y>0.||(abs(nn.y)<.05&&nn.x>0.))nn=-nn;c.g=uint(clamp(dot(G-D*h,nn)/R*.5+.5,0.,1.)*255.);}}}}
 // 눈사람 몸에 닿은 가루는 털려 나간다
 if(shed>0.&&bq.x<shed-1.6&&bq.y<-.6&&DENS[c.r]>=20&&DENS[c.r]<255&&!isLiq(c.r))c=mk(0u,0.);
 if(eat>0.&&bq.x<1.6&&bq.y<1.6&&(c.r==5u||c.r==31u)&&r3<eat)c=mk(0u,0.);
 if((c.a&128u)!=0u&&!rig(c.r)&&(!(c.r==3u||c.r==5u||c.r==37u)||r<.04))c.a&=127u; // 갓 부서진 가루의 표시는 곧 사라진다
 if(hot)c.a|=4u;if(!isLiq(c.r)&&c.r!=11u&&!(rig(c.r)&&(c.a&128u)!=0u))nv=ivec4(0);
 o=c;ov=nv;}`;
 const HEAT=HEAD+`uniform usampler2D S,HT;uniform ivec2 size;uniform uint seed;uniform sampler2D WL;out uvec4 o;
float T(ivec2 q){uvec4 v=texelFetch(HT,clamp(q,ivec2(0),size/4-1),0);return float(v.r*256u+v.g)*(1200./65535.)-100.;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);float t=T(p);float sum=0.,k=0.;int sol=0;
 for(int y=0;y<4;y++)for(int x=0;x<4;x++){uvec4 s4=texelFetch(S,p*4+ivec2(x,y),0);uint m=s4.r;if(m==7u||m==32u){sum+=330.*.3;k+=.3;}else if(m==9u){sum+=290.*.32;k+=.32;}else if(m==35u){sum+=420.*.34;k+=.34;}else if(m==44u){sum+=-5.*.03;k+=.03;}else if(m==6u){sum+=-4.*.03;k+=.03;}else if(m==5u||m==22u){sum+=-1.*.02;k+=.02;}else if(m==2u&&(s4.a&2u)!=0u){sum+=64.*.3;k+=.3;}if(DENS[m]>=255)sol++;} // 온천돌(2): 물을 끓이지 않고 따뜻하게만 데운다
 float con=.5-.018*float(sol);t+=((T(p+ivec2(1,0))+T(p-ivec2(1,0))+T(p+ivec2(0,1))*1.06+T(p-ivec2(0,1))*.94)*.25-t)*con;
 float am=texelFetch(WL,p*4+1,0).r<.5?-4.:4.5;t+=(am-t)*.0045;if(k>0.)t+=(sum/k-t)*min(k,.6)*.35;
 float v=clamp((t+100.)*(65535./1200.)+rnd(p,seed),0.,65535.);uint u=uint(v);o=uvec4(u>>8u,u&255u,0,0);}`;
 const EMIT=HEAD+`uniform usampler2D S,C;uniform sampler2D WL,L;uniform float time;uniform vec4 lp[12];uniform vec3 lc[12];out vec4 o;
bool clear_(uint m){return m==23u||m==27u||m==6u||m==14u||m==15u||m==30u||m==25u||m==38u||m==39u||m==40u||m==42u||m==43u||m==44u||m==45u||m==47u||m==49u;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 e=vec3(0);float op=0.,fs=0.,fg=0.,cr=0.;
 for(int y=0;y<4;y++)for(int x=0;x<4;x++){ivec2 q=p*4+ivec2(x,y);uvec4 s=texelFetch(S,q,0);uint m=s.r;
  if(m==7u)e+=(s.a&8u)!=0u?vec3(.3,1.,.4):(s.a&32u)!=0u?vec3(.6,.45,1.):vec3(1.,.55,.2);else if(m==9u)e+=vec3(.8,.34,.1);else if(m==32u)e+=vec3(2.,1.5,1.2);else if(m==27u)e+=vec3(1.5,1.25,.7)*float(s.b)/255.;else if(m==30u)fg+=s.g>=200u?1.:.12;else if(m==6u)e+=vec3(.01,.04,.075);else if(m==29u)e+=vec3(.05,.13,.1);else if(m==19u)e+=vec3(.2,.17,.08);else if(m==31u)fs+=1.;else if(m==15u)e+=vec3(.05,.03,.05);else if(m==35u)e+=vec3(.42,.12,.03);else if(m==45u)e+=vec3(1.7,1.25,.6);else if(m==38u){cr+=1.;e+=vec3(1.1,1.,1.3)*float(s.b)/255.;}else if(m==40u)e+=vec3(.1,.1,.12);else if(m==46u)e+=vec3(1.6,1.3,.6)*float(s.b)/255.;else if(m==44u)e+=vec3(.015,.04,.06);
  uint t=texelFetch(C,q,0).r;if(t>14u)e+=t>18u?vec3(2.4,2.5,3.):vec3(.5,.7,1.3);
  if(m==0u&&texelFetch(WL,q,0).r<.5)e+=vec3(.2,.21,.26);if((DENS[m]>=255&&!clear_(m))||isPow(m))op+=1.;else if(isLiq(m)||m==6u||m==38u||m==42u)op+=.3;}
 e=e*.16+vec3(.1,.55,.52)*min(fg*.15,.8);if(cr>0.){vec3 pv=texelFetch(L,p,0).rgb;vec3 hue=.5+.5*cos(6.2832*(float(p.x+p.y)*.09+time*.04+vec3(0.,.33,.67)));e+=hue*min(cr*.1,.6)*(.22+1.5*dot(pv,vec3(.33)));} // 수정: 둘레의 빛을 받아 무지갯빛으로 되비춘다
if(fs>0.)e=max(e,vec3(.5,.58,.98)*(.34+.66*min(1.,fs/9.))); // 요정눈은 몇 알만 있어도 은은하게 빛난다
 for(int i=0;i<12;i++){float d=length((vec2(p)+.5)*4.-lp[i].xy);if(d<4.)e=max(e,lc[i]*(1.-d*.08));}
 o=vec4(min(e,1.),.925-op*.0125);}`;
 // 빛 번짐. a에는 물의 깊이를 쌓는다
 const PROP=HEAD+`uniform sampler2D E,L;uniform usampler2D S;uniform ivec2 size;out vec4 o;vec4 G(ivec2 q){return texelFetch(L,clamp(q,ivec2(0),size/4-1),0);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 e=texelFetch(E,p,0);float t=e.a,u=t-.035;vec4 up=G(p-ivec2(0,1));vec3 v=max(max(G(p+ivec2(1,0)).rgb,G(p-ivec2(1,0)).rgb),max(G(p+ivec2(0,1)).rgb,up.rgb))*t;
 v=max(v,max(max(G(p+ivec2(1,1)).rgb,G(p+ivec2(-1,1)).rgb),max(G(p+ivec2(1,-1)).rgb,G(p+ivec2(-1,-1)).rgb))*u);
 bool w=isLiq(texelFetch(S,p*4+ivec2(1,2),0).r)||isLiq(texelFetch(S,p*4+ivec2(2,1),0).r);float a0=G(p).a,ta=w?min(1.,(up.a*2.+G(p+ivec2(1,0)).a+G(p-ivec2(1,0)).a)*.25+.075):0.;o=vec4(max(e.rgb,v-.0025),mix(a0,ta,.4));}`;
 // ── 5. 화면 ──
 const VIEW=HEAD+`uniform usampler2D S,HT,C;uniform isampler2D V;uniform sampler2D WL,PAL,L,E;uniform ivec2 size,off,big;uniform vec2 cam,res;uniform float sc,time;uniform vec3 skA,skB,tint;uniform vec4 dk,wx;uniform float dq;uniform vec3 me;out vec4 o;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
uvec4 at(ivec2 q){return texelFetch(S,clamp(q-off,ivec2(0),size-1),0);}int vol(ivec2 q){return texelFetch(V,clamp(q-off,ivec2(0),size-1),0).x;}
vec3 pal(uint m,uint v){return texelFetch(PAL,ivec2(int(v&7u),int(m)),0).rgb;}
float temp(vec2 w){uvec4 h=texelFetch(HT,clamp(ivec2(w/4.)-off/4,ivec2(0),size/4-1),0);return float(h.r*256u+h.g)*(1200./65535.)-100.;}
// 먼 산 네 겹: 멀수록 하늘색에 가깝고, 낮고 잔잔하고, 걸어도 거의 움직이지 않는다
float rg(float x,int k){return k==0?abs(sin(x*.071+1.))*3.2+sin(x*.019)*4.+sin(x*.006+2.)*3.:k==1?abs(sin(x*.052+4.))*3.+sin(x*.016+3.)*6.+sin(x*.043)*2.:k==2?sin(x*.014+1.)*7.+sin(x*.037+2.)*2.6:sin(x*.017+4.)*5.+sin(x*.05)*1.6;}
vec3 sky(vec2 w,ivec2 px){float d=float((px.x&1)*2+(px.y&1)*3-(px.x&1)*(px.y&1)*4)/4.;float t=floor(clamp((w.y+90.)/235.,0.,1.)*12.+d)/12.;vec3 c=mix(skA,skB,t*t*.35+t*.65);vec3 hz=skB*1.1+.045,dk=skA*.72;
 vec2 s=floor(w-cam*.94);vec2 g=floor(s/13.);vec2 q=s-g*13.;float h=hh(g);vec2 a_=floor(vec2(hh(g+3.),hh(g+9.))*13.);
 if(h>.62&&q==a_&&w.y<104.+cam.y*.3)c=mix(c,h>.93?vec3(1.,.86,.5):vec3(1),(.55+.45*sin(time*(1.+h*2.)+h*40.))*(1.-smoothstep(60.,112.,w.y)));
 // 달: 밤마다 조금씩 차오른다. 오로라: 깊은 밤의 하늘에 너울거린다
 if(wx.x>.05){vec2 md=floor((w-cam)-vec2(res.x/sc*.2,34.-cam.y*.16));float ml=length(md);if(ml<9.5&&length(md+vec2(19.5*wx.x,0.))>9.5)c=vec3(1.,.96,.8)*(hh(floor(md/3.)+7.)>.78?.9:1.);else c+=vec3(.15,.14,.1)*wx.x*floor(max(0.,1.-ml/30.)*6.)/6.;}
 if(wx.y>0.){float ay=(w.y+78.)/120.;if(ay>0.&&ay<1.){float ax=(w.x-cam.x*.9)*.022,cu=ns(vec2(ax+time*.03,ay*1.3-time*.015))*.7+ns(vec2(ax*2.7-time*.05,3.))*.4;float band=smoothstep(.5,.85,cu)*smoothstep(0.,.3,ay)*smoothstep(1.,.5,ay)*(.55+.45*ns(vec2((w.x-cam.x*.9)*.5,time*.3)));c=mix(c,mix(vec3(.3,1.,.62),vec3(.62,.42,1.),ay),floor(band*5.)/5.*wx.y*.55);}}
 float cy=cam.y-40.;
 for(int k=0;k<4;k++){float fk=float(k),x=floor(w.x-cam.x*(k==0?.95:k==1?.89:k==2?.79:.62)+fk*131.),m=(k==0?109.:k==1?120.:k==2?130.:140.)+cy*(.34-fk*.075)-rg(x,k);
  vec3 col=mix(hz,dk,k==0?.13:k==1?.28:k==2?.47:.72);float base=m;
  if(k==3){float cl=floor(x/7.),r=hh(vec2(cl,5.)),dx=abs(x-(cl*7.+3.));if(r>.52)m-=max(0.,(4.+r*5.)-dx*2.4);}
  // 안개는 언덕 능선에서부터 깔린다. 나무나 집 모양을 따라가면 탑처럼 길어 보인다
  if(w.y>m)c=mix(col,hz,.42*smoothstep(0.,k==3?26.:15.,w.y-base));
  if(k==3){float hc=floor(x/74.),hx=x-(hc*74.+20.+floor(hh(vec2(hc,8.))*30.));if(hh(vec2(hc,2.))>.42&&abs(hx)<7.){float g=floor((140.+cy*.115)-rg(x-hx,3))+1.,e=g-w.y,a=abs(hx);
    if(e>=0.&&e<5.&&a<5.)c=mix(col,skB*1.1+vec3(.07,.05,.05),.42);
    if(e>=1.&&e<3.&&(a==2.||a==3.))c=vec3(1.,.8,.42);
    if(e>=5.&&e<10.&&a<=6.-(e-5.)*1.3)c=e>=6.-(a>4.?1.:0.)&&a>=6.-(e-4.)*1.3-1.6?mix(hz,vec3(.88,.92,1.),.55):col*.8;
    if(hx==3.&&e>=8.&&e<11.)c=col*.75;}}}
 // 내리는 눈: 세 겹이 저마다 다른 빠르기로 흩날린다
 if(wx.z>0.)for(int k=0;k<2;k++){float fk=float(k),g=6.+fk*5.;vec2 q=floor(w-cam*(.55+fk*.3)+vec2(sin(time*.4+fk*2.)*2.+time*wx.w*(3.+fk),-time*(5.+fk*4.5)));vec2 id=floor(q/g);float h=hh(id+fk*17.);if(h<wx.z*(.6+fk*.2)){vec2 a=floor(fract(h*vec2(91.7,37.3))*g);if(q-id*g==a)c=mix(c,vec3(1.),.52+fk*.3);}}
 return c;}
// 이 칸 바닥에서 잰 수면 높이. 액체가 없으면 -1
float lv(ivec2 q){uvec4 s=at(q);if(isLiq(s.r)){float v=min(float(vol(q))/255.,1.);if(isLiq(at(q-ivec2(0,1)).r)&&v>.6)return 1.+min(float(vol(q-ivec2(0,1)))/255.,1.);return v;}if(isE(s.r)&&isLiq(at(q+ivec2(0,1)).r))return min(float(vol(q+ivec2(0,1)))/255.,1.)-1.;return -9.;}
void main(){vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 w=cam+fc/sc;
 float T0=temp(w);if(T0>60.){float a=min(1.,(T0-60.)/260.)*.26;vec2 w2=w+vec2(sin(w.y*.9-time*4.)*a,sin(w.x*.7+time*2.6)*a*.35);if(open_(at(ivec2(floor(w))).r)&&open_(at(ivec2(floor(w2))).r))w=w2;} // 아지랑이: 뜨거운 곳의 공기만 가늘게 일렁인다. 돌과 흙은 흔들리지 않는다
 ivec2 p=ivec2(floor(w));if(p.x<0||p.x>=big.x||p.y>=big.y){o=vec4(.09,.08,.09,1);return;}if(p.y<0){o=vec4(sky(floor(w),p),1);return;}
 uvec4 c=at(p);uint m=c.r;bool wall=texelFetch(WL,p-off,0).r>.5;vec4 LL=texture(L,(w-vec2(off))/vec2(size));vec3 lit=LL.rgb;if(me.z>0.){float q=max(0.,1.-length((w-me.xy)*vec2(1.,1.15))/88.);lit=max(lit,lit*.35+vec3(.74,.64,.47)*me.z*q*q*(3.-2.*q));} // 둥글이의 넓은 등불
vec3 em=texture(E,(w-vec2(off))/vec2(size)).rgb;vec2 fr=fract(w);
 float s=hh(floor(vec2(p)/2.));vec3 bk;if(wall){float st=floor(ns(vec2(w.x*.011,w.y*.06+sin(w.x*.023)*1.6))*5.)/5.;bk=vec3(.295,.196,.135)*(.92+s*.13)*mix(vec3(.86,.9,1.02),vec3(1.12,1.04,.9),st);bk=mix(bk,bk*vec3(.74,.8,1.04),smoothstep(260.,820.,w.y));}else bk=sky(vec2(p),p); // 뒷벽에는 깊이에 따라 지층 무늬가 비친다
 // 액체의 모양: 양쪽 칸과 이어 매끈한 수면을 만든다
 uint lm=0u;float surf=9.;float thin=1.;if(isLiq(m)||isE(m)){float h0=lv(p);int sx=fr.x>.5?1:-1;if(h0>-2.){float h1=lv(p+ivec2(sx,0));if(h1<-2.)h1=h0;float H=mix(h0,h1,abs(fr.x-.5));
   if(isLiq(m)&&isE(at(p+ivec2(0,1)).r)){lm=m;surf=9.;}
   else{surf=H-(1.-fr.y);if(surf>0.)lm=isLiq(m)?m:at(p+ivec2(0,1)).r;}}
  if(lm==0u&&isLiq(m))m=0u;
  // 떨어지는 물줄기: 위아래 칸을 이어 그린다
  uint bw=at(p+ivec2(0,1)).r;if((isLiq(c.r)&&isE(bw))||(isE(c.r)&&lm==0u)){float sm=0.;uint k=0u;for(int i=-2;i<=2;i++){uvec4 y=at(p+ivec2(0,i));if(isLiq(y.r)&&(i>=0||isE(at(p+ivec2(0,i+1)).r)||i<0)){sm+=float(vol(p+ivec2(0,i)))/(i==0?255.:340.);k=y.r;}}bool sky2=isE(at(p+ivec2(0,3)).r);if(k!=0u&&(isLiq(c.r)||(isLiq(at(p-ivec2(0,1)).r)&&isLiq(bw)))){lm=k;surf=9.;thin=clamp(.2+sm*.75,.2,.95);}}}
 if(m==0u&&wall){for(int i=0;i<4;i++){ivec2 q=p+ivec2(i<2?(i*4-2):0,i<2?0:(i*4-10));uint n=at(q).r;if(n==1u||n==2u||n==16u||n==20u){bk*=.7;break;}}}
 vec3 col=bk;float self=0.;
 if(m==0u&&lm==0u&&!wall)self=9.;
 if(lm==4u){float dp=LL.a;float g1=ns(vec2(w.x*.11+time*.25,w.y*.16-time*.1)),g2=ns(vec2(w.x*.2-time*.3,w.y*.27+time*.14));float ca=smoothstep(.5,.95,g1*.55+g2*.55);
  vec3 sh=vec3(.35,.68,.9),de=vec3(.1,.24,.56);col=mix(sh,de,smoothstep(0.,.9,dp));col+=ca*vec3(.10,.15,.16)*(1.-dp*.6);col=mix(col,bk,wall?.24*(1.-dp*.7):.1);col=mix(bk,col,thin);
  if(((c.r==4u?c.a:at(p+ivec2(0,1)).a)&16u)!=0u){vec2 q=floor(w);col=mix(col,vec3(.6,.87,.76),.46*thin);if(hh(vec2(q.x,floor(q.y+time*(4.+3.*hh(vec2(q.x,1.))))))>.978)col=mix(col,vec3(.93,1.,.96),.6);} // 따뜻한 물: 뿌연 옥빛에 방울이 오른다
  bool ln=surf<.42&&isE(at(ivec2(floor(w-vec2(0.,.55)))).r);if(ln)col=mix(col,vec3(.82,.95,1.),.72);else if(surf<1.6&&surf>=.42)col+=.06*(1.6-surf);}
 else if(lm==22u){float g=ns(w*.9+vec2(time*.1,0.));col=mix(vec3(.62,.78,.9),vec3(.88,.95,1.),step(.52,g));if(surf<.4)col=vec3(.97);}
 else if(lm==35u){vec2 q=floor(w);float n1=ns(vec2(q.x*.17+time*.025,q.y*.21-time*.01)),n2=ns(vec2(q.x*.07-time*.02,q.y*.09+3.));
  float dpt=0.;for(int i=1;i<=3;i++){if(isLiq(at(p-ivec2(0,i)).r))dpt+=1.;else break;}
  float hot=clamp((T0-150.)/230.,0.,1.),crack=1.-smoothstep(0.,.05,abs(n1-.5)),lvl=crack*(.5+.6*hot)+max(0.,n2-.48)*1.5*hot+(dpt<.5?.2+.3*hot:0.)+(thin<.9?.1:0.);
  float bx=floor(q.x/11.),ph=fract(time*.13+hh(vec2(bx,5.)));if(ph>.8){float rr=(ph-.8)*16.;if(abs(q.x-(bx*11.+5.))<rr&&dpt<rr*.8)lvl+=.55;} // 이따금 방울 하나가 부풀었다 꺼진다
  int k=int(clamp(lvl*3.2,0.,3.));col=k==0?vec3(.1,.04,.05):k==1?vec3(.46,.09,.05):k==2?vec3(.93,.4,.08):vec3(1.,.8,.36);self=k==0?.3:k==1?.62:k==2?.95:1.15;col=mix(bk,col,thin);} // 용암: 고여 있으면 어두운 껍질에 틈만 빛나고, 뜨겁거나 흐르는 곳만 밝다
 else if(m==7u||m==9u){uint v=uint(hh(vec2(p)+floor(time*vec2(14.,21.)))*8.);col=pal(m,v);if(m==16u&&(c.a&32u)!=0u)col=mix(vec3(1.12,1.06,.92),vec3(.93,.86,.7),step(.62,hh(vec2(p)))*.8);self=1.2;if(m==7u)col=mix(col,vec3(1.,.95,.7),clamp(float(c.b)/60.-.2,0.,.6));if(m==7u&&(c.a&56u)!=0u){vec3 tc=(c.a&8u)!=0u?vec3(.3,1.,.5):(c.a&16u)!=0u?vec3(1.,.96,.42):vec3(.64,.5,1.);col=mix(tc*(.7+.3*hh(vec2(p)+floor(time*12.))),vec3(1.),clamp(float(c.b)/60.-.25,0.,.5));}}
 else if(m==32u){col=pal(m,c.g>>5);self=1.35;}
 else if(m==11u){col=mix(bk,pal(m,c.g>>5),.45);}else if(m==12u){col=mix(bk,pal(m,c.g>>5),min(.65,float(c.b)/170.));}
 else if(m==40u){float a=min(1.,float(c.b)/60.);col=mix(bk,pal(40u,uint(6.99-float(c.g)/255.*6.99)),.86*a);self=.95*a;}
 else if(isCloud(m)){float g=ns(vec2(w.x*.22,w.y*.3)+time*.12);col=mix(pal(m,uint(g*8.)),bk,.12+.5*(1.-min(1.,float(c.b)/90.)));if(m==26u&&texelFetch(C,p-off,0).r>14u)col=vec3(1.);}
 else if(m!=0u){uint v=m==1u||m==2u||m==16u?c.g:(c.g>>5);if(m==14u||m==29u||m==43u||m==47u)v=uint(s*8.);if(m==42u||m==49u||m==36u||m==38u||m==45u||m==46u||m==48u)v=uint(hh(vec2(p))*8.);if(m==30u)v=c.g>=200u?(uint(hh(vec2(p))*4.)==3u?5u:c.g&3u):4u;col=pal(m,v);if(m==16u&&(c.a&32u)!=0u)col=mix(vec3(1.12,1.06,.92),vec3(.93,.86,.7),step(.62,hh(vec2(p)))*.8);
  if(m==1u&&(c.a&8u)!=0u)col*=vec3(.7,.62,.6);
  if(m==6u||m==23u){col=mix(col,bk,m==23u?.55:.25)+.12*step(.93,hh(floor(vec2(p)/vec2(1,3))));}
  if(m==27u){float b=float(c.b)/255.;col=mix(col*.75,vec3(1.,.96,.72),b);self=b*1.35;}
  if(m==18u)col+=.1*step(.9,hh(vec2(p)));
  uint up=at(p-ivec2(0,1)).r,dn=at(p+ivec2(0,1)).r;if(DENS[m]>=255&&m!=23u&&m!=30u&&m!=40u){if(open_(up))col=col*1.13+.03;else if(open_(dn))col*=.78;}
  if(m==36u)col+=.16*step(.9,hh(floor(vec2(p)/vec2(3,1))));
  if(m==38u){vec3 hue=.5+.5*cos(6.2832*(float(p.x+p.y)*.09+time*.04+vec3(0.,.33,.67)));col=mix(mix(col,hue,.38),bk,.16)+.3*step(.93,hh(vec2(p)+floor(time*2.)));self=.5+float(c.b)/255.;col+=float(c.b)/255.*.5;}
  if(m==42u&&hh(vec2(p)*1.7)>.9)col*=.8;
  if(m==44u){col=mix(col,bk,.15);if(hh(vec2(p)+floor(time*2.5))>.92)col=vec3(1.3);}
  if(m==45u){float fl=.86+.14*sin(time*6.+hh(floor(vec2(p)/3.))*40.);col=mix(col,vec3(1.,.95,.68),.45)*fl;self=1.3;}
  if(m==46u){float b=float(c.b)/255.;col=mix(col,vec3(1.,.99,.85),b*.8)+.14*step(.88,hh(vec2(p)));self=b*1.3;}
  if(m==2u&&(c.a&2u)!=0u)col=mix(col,vec3(.66,.44,.36),.2); // 온천돌은 살짝 붉다
  if(m==48u){col=mix(col,bk,.14)+.2*step(.82,hh(floor((vec2(p)+vec2(0.,floor(sin(time*3.+float(p.x)*.5)+.5)))/2.)));}
  if(m==47u){bool inw=up==4u||at(p-ivec2(1,0)).r==4u||at(p+ivec2(1,0)).r==4u;float cx=.5+.36*sin(time*1.7+w.y*.6+hh(vec2(float(p.x),3.))*6.);if(inw&&abs(fr.x-cx)>.3)col=mix(vec3(.35,.68,.9),vec3(.1,.24,.56),smoothstep(0.,.9,LL.a));}
  if(m==49u&&open_(up)&&fr.y<.6&&hh(vec2(floor(w.x*2.),float(p.y)))>.5)col=bk;
  if(m==5u&&(c.a&8u)!=0u)col=mix(col,pal(40u,uint(6.99-float(c.g)/255.*6.99)),.62);if((m==5u||m==19u||m==31u||m==37u)&&hh(vec2(p)+floor(time*3.))>.993)col=vec3(1.3);
  if(m==19u||m==31u||(m==30u&&c.g>=200u))self=m==30u?1.05:.85;}
 if(m!=0u||lm!=0u||wall){vec3 amb=wall?mix(vec3(.7,.65,.62),vec3(.56,.52,.55),smoothstep(200.,480.,w.y))*tint*(1.-dq*(1.-smoothstep(.7,1.5,length((w-dk.xy)/dk.zw)))):vec3(.86,.9,1.05);
 vec3 Lx=amb+lit*.95;Lx+=(hh(vec2(p))-.5)*(lm!=0u?0.:.05);Lx=max(Lx,vec3(self));col=vec3(.05,.035,.08)+(col-vec3(.05,.035,.08))*min(Lx,vec3(1.35));col+=em*em*.5*vec3(1.,.85,.75);float cool=max(0.,LL.b-LL.r);col+=vec3(.2,.26,.46)*cool*(1.-min(1.,dot(col,vec3(.33))*1.1))*2.3;} // 푸른 빛은 갈색 벽에 묻히므로 공기 중에 옅게 번지게 한다
 uint ct=texelFetch(C,p-off,0).r;if(ct>14u){if(ct>18u)col=mix(col,vec3(.93,.96,1.),clamp(float(ct-18u)/26.,0.,1.));else if(isCond(c.r))col=mix(col,vec3(.75,.93,1.),c.r==4u?step(.55,hh(vec2(p)+floor(time*30.)))*.8:.8);}
 o=vec4(col,1);}`;
 // ── 창 옮기기: 창의 내용을 큰 땅에 돌려놓고, 새 자리의 내용을 가져온다 ──
 const CP2=HEAD+OUT2+`uniform usampler2D S;uniform isampler2D V;uniform ivec2 d;void main(){ivec2 p=ivec2(gl_FragCoord.xy)+d;o=texelFetch(S,p,0);ov=texelFetch(V,p,0);}`;
 const CPU_=HEAD+`uniform usampler2D S;uniform ivec2 d,size;out uvec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy)+d;o=p.x<0||p.y<0||p.x>=size.x||p.y>=size.y?uvec4(0,0,255,0):texelFetch(S,p,0);}`;
 const CPF=HEAD+`uniform sampler2D S;uniform ivec2 d,size;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy)+d;o=p.x<0||p.y<0||p.x>=size.x||p.y>=size.y?vec4(0):texelFetch(S,p,0);}`;
 const SPR_VS=`#version 300 es
uniform vec4 rect;uniform vec2 res;uniform float rot;uniform vec2 piv;out vec2 uv;void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);uv=q;vec2 v=(q-piv)*rect.zw;float c=cos(rot),s=sin(rot);v=vec2(v.x*c-v.y*s,v.x*s+v.y*c)+rect.xy;gl_Position=vec4(v.x/res.x*2.-1.,1.-v.y/res.y*2.,0,1);}`;
 const SPR_FS=`#version 300 es
precision highp float;uniform sampler2D X;uniform float dark,wob,time,add;in vec2 uv;out vec4 o;void main(){vec2 u=uv;u.x+=sin(u.y*5.+floor(time*7.)/7.*5.)*wob*(1.-u.y);if(u.x<0.||u.x>1.)discard;vec4 c=texture(X,u);o=vec4(c.rgb*dark,c.a*(1.-add));}`;
 function prog(vs,fs,name){const p=gl.createProgram();for(const [t,s] of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(name+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(name+' link: '+gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return{p,u};}
 const FM=()=>({u8:[gl.RGBA8UI,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE],i16:[gl.RGBA16I,gl.RGBA_INTEGER,gl.SHORT],rg:[gl.RG8UI,gl.RG_INTEGER,gl.UNSIGNED_BYTE],n8:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE],r8:[gl.R8,gl.RED,gl.UNSIGNED_BYTE]});
 function tex(w,h,f,data,lin){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const [i,a,b]=FM()[f];gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,a,b,data||null);const m=lin?gl.LINEAR:gl.NEAREST;for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,m],[gl.TEXTURE_MAG_FILTER,m],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;}
 const mkF=(...ts)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers(ts.map((_,i)=>gl.COLOR_ATTACHMENT0+i));if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE&&!gl.isContextLost())throw Error('framebuffer');return{t:ts[0],v:ts[1],f};};
 const use=(q,b)=>{gl.useProgram(q.p);let n=0;for(const k in b){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,b[k]);gl.uniform1i(q.u[k],n++);}return q.u;};
 const pass=(f,w,h,x=0,y=0)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(x,y,w,h);gl.drawArrays(gl.TRIANGLES,0,3);};
 const hexb=q=>[1,3,5].map(o=>parseInt(q.slice(o,o+2),16));const flip=()=>{pass(st[1-cur],W,H);cur=1-cur;};
 const vol0=d=>{const v=new Int16Array(d.length);for(let i=0;i<d.length;i+=4)if(d[i]===4||d[i]===22||d[i]===35)v[i]=255;else if(d[i]===11)v[i]=110;return v;};
 const heat0=world=>{const w=BW/4,h=BH/4,h0=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=world.wall[(y*4+1)*BW+x*4+1]?4.5:-4,v=(t+100)*65535/1200|0,i=(y*w+x)*4;h0[i]=v>>8;h0[i+1]=v&255;}return h0;};
 const cp=(q,b,d,sz)=>{const u=use(q,b);gl.uniform2i(u.d,...d);if(sz)gl.uniform2i(u.size,...sz);};
 const push=()=>{gl.disable(gl.BLEND);cp(P.cp2,{S:st[cur].t,V:st[cur].v},[-ox,-oy]);pass(B.st,W,H,ox,oy);cp(P.cpu,{S:heat[hc].t},[-ox/4,-oy/4],[W/4,H/4]);pass(B.heat,W/4,H/4,ox/4,oy/4);};
 const pull=()=>{gl.disable(gl.BLEND);cp(P.cp2,{S:B.st.t,V:B.st.v},[ox,oy]);pass(st[cur],W,H);cp(P.cpu,{S:B.heat.t},[ox/4,oy/4],[BW/4,BH/4]);pass(heat[hc],W/4,H/4);cp(P.cpf,{S:B.wall},[ox,oy],[BW,BH]);pass(wallT,W,H);};
 const spot=(x,y)=>[Math.max(0,Math.min(BW-W,Math.round((x-W/2)/16)*16)),Math.max(0,Math.min(BH-H,Math.round((y-H/2)/16)*16))];
 // 번짐과 찌릿은 창을 옮길 때 함께 밀어 준다
 const slide=(dx,dy)=>{cp(P.cpu,{S:chg[cc].t},[dx,dy],[W,H]);pass(chg[1-cc],W,H);cc=1-cc;cp(P.cpf,{S:light[lc].t},[dx/4,dy/4],[W/4,H/4]);pass(light[1-lc],W/4,H/4);lc=1-lc;};
 const chg0=()=>{const d=new Uint8Array(W*H*4);for(let i=2;i<d.length;i+=4)d[i]=255;return d;};
 function mkWin(){for(const f of[...st,...heat,...light,...chg,emitT,wallT])if(f){gl.deleteFramebuffer(f.f);gl.deleteTexture(f.t);if(f.v)gl.deleteTexture(f.v);}
  st=[0,1].map(()=>mkF(tex(W,H,'u8'),tex(W,H,'i16')));heat=[0,1].map(()=>mkF(tex(W/4,H/4,'u8')));light=[0,1].map(()=>mkF(tex(W/4,H/4,'n8',new Uint8Array(W*H/4),1)));chg=[0,1].map(()=>mkF(tex(W,H,'u8',chg0())));emitT=mkF(tex(W/4,H/4,'n8',null,1));wallT=mkF(tex(W,H,'r8'));cur=hc=lc=cc=0;}
 function mkBig(world){if(B.st&&BW===world.W&&BH===world.H)return;if(B.st){gl.deleteFramebuffer(B.st.f);gl.deleteFramebuffer(B.heat.f);for(const t of[B.st.t,B.st.v,B.heat.t,B.wall])gl.deleteTexture(t);}BW=world.W;BH=world.H;B={st:mkF(tex(BW,BH,'u8'),tex(BW,BH,'i16')),heat:mkF(tex(BW/4,BH/4,'u8')),wall:tex(BW,BH,'r8')};}
 const reads=[],pool=[];let RT=null;
 // 되읽기 형식은 기기마다 다르다. 약속된 형식(32비트)만 되는 기기에서는 받아서 줄인다
 const rdType=()=>{if(RT)return RT;const g=a=>{gl.readBuffer(a);return gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);};gl.bindFramebuffer(gl.FRAMEBUFFER,st[cur].f);const a=g(gl.COLOR_ATTACHMENT0),b=g(gl.COLOR_ATTACHMENT1);gl.readBuffer(gl.COLOR_ATTACHMENT0);return RT={u:a===gl.UNSIGNED_BYTE,s:b===gl.SHORT};};
 const api={sky:[[.055,.09,.22],[.17,.26,.5]],tint:[1,1,1],dk:[0,0,1,1],dq:0,me:[0,0,0],wx:[.3,0,.4,.2],
  init(world,cx,cy){gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl)return false;api.gl=gl;gl.disable(gl.DITHER);gl.bindVertexArray(gl.createVertexArray());
   for(const [k,s] of Object.entries({move:MOVE,liq:LIQ,fall:FALL,chg:CHG,react:REACT,heat:HEAT,emit:EMIT,prop:PROP,view:VIEW,cp2:CP2,cpu:CPU_,cpf:CPF}))P[k]=prog(VS,s,k);P.spr=prog(SPR_VS,SPR_FS,'sprite');
   st=[];heat=[];light=[];chg=[];emitT=wallT=null;B={};BW=BH=0;mkWin();
   const pd=new Uint8Array(8*N*4);for(let i=0;i<N;i++)for(let v=0;v<8;v++)pd.set([...hexb(COLS[i][v]),255],(i*8+v)*4);palT=tex(8,N,'n8',pd);reads.length=pool.length=0;api.load(world,cx,cy);return true;},
  load(world,cx=world.tree,cy=200){while(reads.length)gl.deleteSync(reads.shift().s);mkBig(world);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);const sub=(t,w,h,f,ty,d)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,f,ty,d);};
   sub(B.st.t,BW,BH,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,world.data);sub(B.st.v,BW,BH,gl.RGBA_INTEGER,gl.SHORT,vol0(world.data));sub(B.heat.t,BW/4,BH/4,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,heat0(world));sub(B.wall,BW,BH,gl.RED,gl.UNSIGNED_BYTE,world.wall.map(v=>v?255:0));
   for(const q of chg)sub(q.t,W,H,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,chg0());[ox,oy]=spot(cx,cy);pull();},
  // 보는 자리가 창 가운데서 멀어지면 창을 옮긴다
  follow(x,y,vw=0,vh=0){const [nx,ny]=spot(x,y),big=W>=768,l=Math.max(0,x-vw/2-4),t=Math.max(0,y-vh/2-4),r=Math.min(BW,x+vw/2+4),b=Math.min(BH,y+vh/2+4),see=l>=ox&&t>=oy&&r<=ox+W&&b<=oy+H;if(see&&Math.abs(nx-ox)<(big?64:32)&&Math.abs(ny-oy)<(big?48:24)||nx===ox&&ny===oy)return false;push();slide(nx-ox,ny-oy);ox=nx;oy=ny;pull();api.moves++;return true;},
  has(x,y,w,h){return x>=ox&&y>=oy&&x+w<=ox+W&&y+h<=oy+H;},moves:0,push(){push();},pull(){pull();},
  // 느린 기기에서는 창을 줄인다. 땅 크기는 그대로다
  shrink(x,y){if(W<768)return false;push();W=576;H=448;mkWin();[ox,oy]=spot(x,y);pull();return true;},
  step(o){frame++;const sd=(Math.random()*4294967295)>>>0,S=()=>({S:st[cur].t,V:st[cur].v});gl.disable(gl.BLEND);
   {const u=use(P.react,{...S(),HT:heat[hc].t,C:chg[cc].t});gl.uniform2i(u.size,W,H);gl.uniform1ui(u.seed,(frame*7+(sd%5))>>>0);gl.uniform4fv(u.seg,o.seg.map((q,i)=>q-(i&1?oy:ox)));gl.uniform4fv(u.br,o.br);gl.uniform4f(u.body,o.body[0]-ox,o.body[1]-oy,o.body[2],o.body[3]);gl.uniform1f(u.eat,o.eat);gl.uniform1f(u.shed,o.shed||0);gl.uniform1f(u.snowf,oy===0?api.wx[2]*.0004:0);{const m=o.imp||[0,0,0,0];gl.uniform4f(u.imp,m[0]-ox,m[1]-oy,m[2],m[3]);}flip();}
   for(let k=0;k<2;k++){const u=use(P.fall,{...S(),C:chg[cc].t});gl.uniform2i(u.size,W,H);gl.uniform1ui(u.seed,(sd+k*557+91)>>>0);flip();}
   for(let k=0;k<4;k++){{const u=use(P.move,S()),q=frame*4+k;gl.uniform2i(u.off,(q>>1)&1,q&1);gl.uniform2i(u.size,W,H);gl.uniform1ui(u.seed,(sd+k*131)>>>0);flip();}
    for(let j=0;j<2;j++){const u=use(P.liq,S());gl.uniform2i(u.size,W,H);gl.uniform1i(u.axis,1-j);gl.uniform1i(u.ph,(k+(j?frame:0))&1);gl.uniform1ui(u.seed,(sd+k*977+j*31)>>>0);flip();}}
   for(let k=0;k<5;k++){const u=use(P.chg,{S:st[cur].t,C:chg[cc].t});gl.uniform2i(u.size,W,H);gl.uniform1ui(u.seed,(sd+k*71)>>>0);gl.uniform1ui(u.slot,(frame/22)>>>0);pass(chg[1-cc],W,H);cc=1-cc;}
   {const u=use(P.heat,{S:st[cur].t,HT:heat[hc].t,WL:wallT.t});gl.uniform2i(u.size,W,H);gl.uniform1ui(u.seed,sd);pass(heat[1-hc],W/4,H/4);hc=1-hc;}},
  lights(lp,lc_){gl.disable(gl.BLEND);const u=use(P.emit,{S:st[cur].t,C:chg[cc].t,WL:wallT.t,L:light[lc].t});gl.uniform1f(u.time,time);gl.uniform4fv(u.lp,lp.map((q,i)=>i%4===0?q-ox:i%4===1?q-oy:q));gl.uniform3fv(u.lc,lc_);pass(emitT,W/4,H/4);for(let k=0;k<8;k++){const v=use(P.prop,{E:emitT.t,L:light[lc].t,S:st[cur].t});gl.uniform2i(v.size,W,H);pass(light[1-lc],W/4,H/4);lc=1-lc;}},
  view(cx,cy,sc,time){gl.disable(gl.BLEND);const u=use(P.view,{S:st[cur].t,V:st[cur].v,HT:heat[hc].t,C:chg[cc].t,WL:wallT.t,PAL:palT,L:light[lc].t,E:emitT.t});gl.uniform2i(u.size,W,H);gl.uniform2i(u.off,ox,oy);gl.uniform2i(u.big,BW,BH);gl.uniform2f(u.cam,cx,cy);gl.uniform2f(u.res,cv.width,cv.height);gl.uniform1f(u.sc,sc);gl.uniform1f(u.time,time);gl.uniform3fv(u.skA,api.sky[0]);gl.uniform3fv(u.skB,api.sky[1]);gl.uniform3fv(u.tint,api.tint);gl.uniform4f(u.dk,...api.dk);gl.uniform4f(u.wx,...api.wx);gl.uniform1f(u.dq,api.dq);gl.uniform3f(u.me,...api.me);pass(null,cv.width,cv.height);},
  texFrom(src,smooth){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);const m=smooth?gl.LINEAR:gl.NEAREST;for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,m],[gl.TEXTURE_MAG_FILTER,m],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;},
  texUpdate(t,src){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);},
  sprite(t,x,y,w,h,o={}){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const u=use(P.spr,{X:t});gl.uniform4f(u.rect,x,y,w,h);gl.uniform2f(u.res,cv.width,cv.height);gl.uniform1f(u.rot,o.rot||0);gl.uniform2f(u.piv,.5,o.mid?.5:1);gl.uniform1f(u.dark,o.dark??1);gl.uniform1f(u.add,o.add||0);gl.uniform1f(u.wob,o.wob||0);gl.uniform1f(u.time,time*(o.sp||1)+(o.ph||0));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);},
  // GPU 결과를 멈추지 않고 되읽기
  request(x,y,w,h,cb){x=Math.max(0,Math.min(BW-w,x|0));y=Math.max(0,Math.min(BH-h,y|0));if(reads.length>9)return false;const in_=api.has(x,y,w,h);const by=rdType().u,n=w*h*4*(by?1:4);let i=pool.findIndex(b=>b.n===n),b=i>=0?pool.splice(i,1)[0]:{n,b:gl.createBuffer(),d:new Uint8Array(n),fresh:1};gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b.b);if(b.fresh){gl.bufferData(gl.PIXEL_PACK_BUFFER,n,gl.STREAM_READ);b.fresh=0;}gl.bindFramebuffer(gl.FRAMEBUFFER,in_?st[cur].f:B.st.f);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.pixelStorei(gl.PACK_ALIGNMENT,1);gl.readPixels(in_?x-ox:x,in_?y-oy:y,w,h,gl.RGBA_INTEGER,by?gl.UNSIGNED_BYTE:gl.UNSIGNED_INT,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);reads.push({s:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),b,x,y,w,h,cb,t:performance.now()});return true;},
  poll(){while(reads.length){const r=reads[0],q=gl.clientWaitSync(r.s,0,0);if(q===gl.TIMEOUT_EXPIRED)break;reads.shift();gl.deleteSync(r.s);if(q===gl.WAIT_FAILED)continue;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,r.b.b);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,r.b.d);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);r.cb(RT.u?r.b.d:Uint8Array.from(new Uint32Array(r.b.d.buffer)),r);if(pool.length<12)pool.push(r.b);api.lag=performance.now()-r.t;}},
  flush(){gl.flush();},finish(){const d=new Uint32Array(4);gl.bindFramebuffer(gl.FRAMEBUFFER,st[cur].f);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.readPixels(0,0,1,1,gl.RGBA_INTEGER,gl.UNSIGNED_INT,d);},
  // 땅 전체를 되읽는다. 한꺼번에 받으면 큰 기기도 버거우니 128줄씩 받는다
  readAll(){const u=rdType().u,d=new Uint8Array(BW*BH*4);push();gl.bindFramebuffer(gl.FRAMEBUFFER,B.st.f);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.pixelStorei(gl.PACK_ALIGNMENT,1);for(let y=0;y<BH;y+=128){const h=Math.min(128,BH-y),n=BW*h*4,o=y*BW*4;if(u)gl.readPixels(0,y,BW,h,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,d.subarray(o,o+n));else{const t=new Uint32Array(n);gl.readPixels(0,y,BW,h,gl.RGBA_INTEGER,gl.UNSIGNED_INT,t);d.set(t,o);}}return{d};},
  lag:0,get W(){return W;},get H(){return H;},get at(){return[ox,oy];}};
 return api;};
