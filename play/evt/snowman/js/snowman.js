// 눈사람 몸 (본편과 같은 그림)
const clamp=(v,a,b)=>v<a?a:v>b?b:v;let time=0;const CRAYON=[[214,62,48],[222,120,40],[240,190,50],[46,140,80],[44,94,170],[110,72,170],[205,62,120],[30,130,145]];
const pc=document.createElement('canvas');pc.width=72;pc.height=84;const px2=pc.getContext('2d');
function drawSnowman(c,x,y,s,p){ // s: 셀당 화면 픽셀
  const g=px2,k=clamp(p.mass/100,.12,1.15),SHD=['#ffffff','#eef3fc','#d5dff1','#b6c5e2'];g.clearRect(0,0,72,84);
  const bw=Math.round(8+11*k),bh=Math.round(7+8*k),hw=Math.round(8+7*k),hh=Math.round(6+6*k),cx=36,by=78,run=p.run||0,bob=p.ground?Math.round(Math.abs(Math.sin(run*.5))*1.6):0;
  const ball=(X,Y,w,h)=>{const r=Math.max(2,h>>2);for(let j=0;j<h;j++){const ins=j<r?r-j:j>=h-r?j-(h-r)+1:0;for(let i=ins;i<w-ins;i++){const l=(i-ins)/(w-2*ins)*.75+j/h*.55,n=((i>>1)+(j>>1))&1?.06:0;const q=p.face>0?1.3-l-.25:l;g.fillStyle=SHD[clamp((l+n)*3.1|0,0,3)];g.fillRect(X+i,Y+j,1,1);}}};
  const top=by-bh,hy=top-hh+2-bob;
  // 나뭇가지 팔(뒤)
  g.strokeStyle='#6a4526';
  ball(cx-(bw>>1),top,bw,bh);ball(cx-(hw>>1),hy,hw,hh);
  const fc=p.face>0?1:-1,eyeY=hy+Math.round(hh*.32),bl=p.blink>0;
  g.fillStyle='#101218';const e1=cx+fc*Math.round(hw*.12),e2=cx+fc*Math.round(hw*.4);const es=k>.5?3:2;if(p.happy>0){g.fillRect(e1-1,eyeY,es,1);g.fillRect(e2-1,eyeY,es,1);g.fillRect(e1-2,eyeY+1,1,1);g.fillRect(e2-2,eyeY+1,1,1);}else{g.fillRect(e1-1,eyeY+(bl?1:0),es,bl?1:es);g.fillRect(e2-1,eyeY+(bl?1:0),es,bl?1:es);}
  // 단추
  g.fillRect(cx+fc*2-1,top+Math.round(bh*.38),2,2);if(k>.45)g.fillRect(cx+fc*2-1,top+Math.round(bh*.7),2,2);
  // 코
  const ny=eyeY+es,nx=cx+fc*Math.round(hw*.22),nl=Math.round(6+4*k);const N1={carrot:['#f79a52','#e27a30'],icicle:['#bfeaff','#86c9ec'],corn:['#ffd84a','#d9a21e'],twig:['#7a5230','#5d3c20']}[p.nose]||['#f79a52','#e27a30'];for(let i=0;i<nl;i++){const X=fc>0?nx+i:nx-i,h=i<nl*.45?3:i<nl*.8?2:1;g.fillStyle=N1[0];g.fillRect(X,ny,1,h);if(h>1){g.fillStyle=N1[1];g.fillRect(X,ny+h-1,1,1);}}if(p.nose==='corn')for(let i=1;i<nl;i+=2){g.fillStyle='#fff0a0';g.fillRect(fc>0?nx+i:nx-i,ny+(i>>1&1),1,1);}
  // 목도리 띠
  const SC2={red:['#c81414','#a10e0e'],long:['#5a7be0','#e05a9c'],kite:['#2f9e8f','#1f7568'],bell:['#d8a21c','#a97c10']}[p.scarf]||['#c81414','#a10e0e'];g.fillStyle=SC2[0];g.fillRect(cx-(hw>>1)+1,top-1-bob,hw-2,3);g.fillStyle=SC2[1];g.fillRect(cx-(hw>>1)+1,top+1-bob,hw-2,1);if(p.scarf==='bell'){g.fillStyle='#fff3a0';g.fillRect(cx-1,top+1,3,3);}
  // 모자
  const hx=cx-(hw>>1);const R=(X,Y,w,h,q)=>{g.fillStyle=q;g.fillRect(X,Y,w,h);};
  if(p.hat==='bucket'){R(hx+1,hy-6,hw-2,7,'#5f86c4');R(hx+1,hy-6,3,7,'#86a8dd');R(hx,hy-1,hw,2,'#44659c');}
  if(p.hat==='wool'){R(hx,hy-3,hw,5,'#b5364e');R(hx,hy,hw,2,'#f0d9c8');R(hx+3,hy-6,hw-6,3,'#b5364e');R(cx-2,hy-9,4,4,'#fff3e4');}
  if(p.hat==='straw'){R(hx-4,hy-1,hw+8,2,'#e2bd62');R(hx+1,hy-6,hw-2,5,'#edcc78');R(hx+1,hy-3,hw-2,2,'#b04a3a');}
  if(p.hat==='star'){for(let i=0;i<hw-2;i++)R(hx+1+i,hy-3-((i%4)<2?(i%4)+1:4-(i%4)),1,4+((i%4)<2?(i%4)+1:4-(i%4)),i%4===1?'#fff0a0':'#ffd23f');R(cx-1,hy-3,2,2,'#d6334c');}
  // 더울 때 땀
  if(p.hotv>.12){g.fillStyle='rgba(95,163,216,.9)';for(let i=0;i<4;i++){const t=(time*1.6+i*.31)%1;if(i/4<p.hotv*1.6)g.fillRect(cx-(bw>>1)+2+i*(bw>>2),hy+t*(by-hy)|0,1,2);}}
  const u=s/2;c.save();c.translate(x,y);c.scale(p.sqx||1,(p.sqy||1)*(p.g<0?-1:1));if(p.tilt)c.rotate(p.tilt);c.imageSmoothingEnabled=false;c.drawImage(pc,-36*u,-78*u,72*u,84*u);c.restore();
  return{neck:(78-top+bob)*u,hh:hh*u,bw:bw*u};
}
