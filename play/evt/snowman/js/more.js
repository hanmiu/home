// ───────── 더 놀거리: 묻힌 보물, 처음 해 본 일, 작은 친구들, 친구의 대답, 종소리, 지도, 밤하늘 ─────────
// 이 파일은 본편의 틈에 끼어드는 것들만 모았다. step()이 stepMore()를, draw()가 drawMore()를 부른다

// ── 새 장식 그림: 보물 열여덟 가지와 화석 둘. 찾은 보물은 겨울나무에도 달 수 있다 ──
Object.assign(ORN,{shell:'조개껍데기',trilo:'삼엽충',egg:'공룡알',amber:'호박 보석',gold:'금덩이',gem_v:'자수정',gem_r:'루비',gem_g:'에메랄드',gem_d:'다이아몬드',coin:'옛날 동전',shard:'토기 조각',marble:'유리구슬',key:'오래된 열쇠',meteor:'별똥돌',leafs:'나뭇잎 화석',tooth:'상어 이빨',button:'잃어버린 단추',fern:'고사리 화석',ammo:'암모나이트',mammoth:'아기 매머드'});
const gemD=(g,c,l)=>{cray(g,'M20 18H44L55 31 32 57 9 31Z',c,l);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.4;g.beginPath();g.moveTo(9,31);g.lineTo(55,31);g.moveTo(20,18);g.lineTo(26,31);g.lineTo(32,57);g.moveTo(44,18);g.lineTo(38,31);g.lineTo(32,57);g.stroke();};
Object.assign(DRAW,{
 shell:g=>{cray(g,'M32 56Q6 46 10 26 20 9 32 12 44 9 54 26 58 46 32 56Z','#ffd9c2','#b8735a');g.strokeStyle='#d89a80';g.lineWidth=2.6;g.beginPath();for(const [x,y] of[[14,26],[22,16],[32,14],[42,16],[50,26]]){g.moveTo(32,53);g.lineTo(x,y);}g.stroke();},
 trilo:g=>{cray(g,'M32 10Q51 12 51 36 50 58 32 59 14 58 13 36 13 12 32 10Z','#b9a88e','#5a4a3a');g.strokeStyle='#5a4a3a';g.lineWidth=2.2;g.beginPath();for(let y=26;y<56;y+=6){g.moveTo(16,y);g.quadraticCurveTo(32,y+5,48,y);}g.moveTo(25,22);g.lineTo(25,57);g.moveTo(39,22);g.lineTo(39,57);g.stroke();g.fillStyle='#3a2e26';g.beginPath();g.arc(22,18,2.4,0,7);g.arc(42,18,2.4,0,7);g.fill();},
 egg:g=>{cray(g,'M32 9Q50 12 52 38 50 59 32 59 14 59 12 38 14 12 32 9Z','#f3ead0','#a89a6a');for(const [x,y,r] of[[24,26,4],[40,34,5],[28,46,3.5],[41,20,2.6]]){g.fillStyle='#c8b888';g.beginPath();g.arc(x,y,r,0,7);g.fill();}},
 amber:g=>{cray(g,blobStar(32,36,23,.84,5),'#f0a428','#a8601c');g.fillStyle='#7a3c10';g.beginPath();g.ellipse(33,39,5,3,.5,0,7);g.fill();g.strokeStyle='#7a3c10';g.lineWidth=1.6;g.beginPath();g.moveTo(29,36);g.lineTo(25,32);g.moveTo(37,36);g.lineTo(41,32);g.stroke();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3.4;g.beginPath();g.arc(32,36,15,3.5,4.4);g.stroke();},
 gold:g=>{cray(g,'M12 44L20 24 36 16 50 24 55 42 43 56 22 56Z','#ffd23f','#a8701c');g.strokeStyle='#fff3a8';g.lineWidth=3;g.beginPath();g.moveTo(22,28);g.lineTo(34,22);g.moveTo(20,42);g.lineTo(28,34);g.stroke();g.strokeStyle='#c8901c';g.beginPath();g.moveTo(36,16);g.lineTo(38,36);g.lineTo(55,42);g.moveTo(38,36);g.lineTo(22,56);g.stroke();},
 gem_v:g=>gemD(g,'#b08af0','#5a3a9a'),gem_r:g=>gemD(g,'#f0506a','#8f1f38'),gem_g:g=>gemD(g,'#4cc88a','#1f7a4c'),gem_d:g=>gemD(g,'#c8f0ff','#5a9cc8'),
 coin:g=>{cray(g,circ(32,36,21),'#c9a04a','#6a4a14');g.fillStyle='#4a3410';g.fillRect(26,30,12,12);g.strokeStyle='#8a6a24';g.lineWidth=2.4;g.beginPath();g.arc(32,36,15,0,7);g.stroke();},
 shard:g=>{cray(g,'M12 22L42 12 54 38 34 58 12 46Z','#c8825a','#6a3a24');g.strokeStyle='#7a4a30';g.lineWidth=2.2;g.beginPath();for(let i=0;i<5;i++){g.moveTo(16+i*7,24+i*2);g.lineTo(22+i*7,34+i*2);g.moveTo(18+i*6,40+i*2);g.lineTo(24+i*6,48+i*2);}g.stroke();},
 marble:g=>{cray(g,circ(32,36,20),'#bfe8f2','#3a7a98');g.strokeStyle='#e05a9c';g.lineWidth=4;g.beginPath();g.moveTo(20,44);g.bezierCurveTo(28,24,36,48,44,28);g.stroke();g.strokeStyle='#f0c23c';g.beginPath();g.moveTo(22,32);g.bezierCurveTo(30,44,36,24,42,42);g.stroke();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.beginPath();g.arc(32,36,13,3.6,4.5);g.stroke();},
 key:g=>{g.lineCap='round';for(const [c,w] of[['#6a4a14',11],['#e3b23a',6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(22,24,9,0,7);g.moveTo(29,31);g.lineTo(50,52);g.moveTo(42,44);g.lineTo(48,38);g.moveTo(47,49);g.lineTo(53,43);g.stroke();}},
 meteor:g=>{const q=g.createRadialGradient(32,36,6,32,36,31);q.addColorStop(0,'rgba(255,170,90,.8)');q.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=q;g.fillRect(0,0,64,64);cray(g,blobStar(32,37,19,.8,7,.3),'#5a5068','#2a2436');for(const [x,y,r] of[[26,32,4],[38,40,5],[36,28,2.6]]){g.fillStyle='#3a3248';g.beginPath();g.arc(x,y,r,0,7);g.fill();}},
 leafs:g=>{cray(g,'M10 20L46 12 56 44 30 58 10 48Z','#a8a29a','#5a544e');g.strokeStyle='#5f5a52';g.lineWidth=2.4;g.beginPath();g.moveTo(20,48);g.quadraticCurveTo(30,34,46,22);for(let i=0;i<4;i++){const x=24+i*5.5,y=43-i*5.4;g.moveTo(x,y);g.lineTo(x-5,y-7);g.moveTo(x,y);g.lineTo(x+8,y+2);}g.stroke();},
 tooth:g=>{cray(g,'M14 16Q32 10 50 16L42 22 32 58 22 22Z','#fbf7ea','#7a7468');cray(g,'M14 16Q32 9 50 16L44 24H20Z','#b8b0a0','#5a544e',3);},
 button:g=>{cray(g,circ(32,36,20),'#3a3550','#16131f');g.strokeStyle='#5a5478';g.lineWidth=3;g.beginPath();g.arc(32,36,14,0,7);g.stroke();g.fillStyle='#e8e4f0';for(const [x,y] of[[27,31],[37,31],[27,41],[37,41]]){g.beginPath();g.arc(x,y,2.8,0,7);g.fill();}},
 fern:g=>{cray(g,'M12 16L50 12 54 50 16 56Z','#b0a08a','#5a4a3a');g.strokeStyle='#4a5a3a';g.lineWidth=2.4;g.beginPath();g.moveTo(32,52);g.lineTo(32,18);for(let i=0;i<5;i++){const y=46-i*6,w=11-i*1.8;g.moveTo(32,y);g.lineTo(32-w,y-5);g.moveTo(32,y);g.lineTo(32+w,y-5);}g.stroke();},
 ammo:g=>{cray(g,circ(32,36,22),'#e8c79a','#7a4e2c');g.strokeStyle='#7a4e2c';g.lineWidth=2.6;g.beginPath();for(let t=0;t<14;t+=.2){const r=1.5+t*1.4;g.lineTo(32+Math.cos(t)*r,36+Math.sin(t)*r);}g.stroke();},
 mammoth:g=>{cray(g,'M8 30Q10 14 28 14 40 6 50 16 58 18 58 30 58 40 53 44 55 52 50 54 46 50 47 40H44V56H36V44H24V56H16V42Q8 40 8 30Z','#b88a5a','#5a3820');cray(g,'M50 36Q50 50 60 46 52 44 53 36Z','#fffbe8','#a89a6a',2.5);g.fillStyle='#2b1a14';g.beginPath();g.arc(49,24,2,0,7);g.fill();}});

// ── 보물: 밤마다 흙 속 깊이 몇 개만 묻혀 있다. 가까이 가면 흙 너머로 반짝이고, 파내면 나타난다 ──
// 따로 모아 두는 쪽은 없다. 찾은 보물은 겨울나무의 장식이 되고, 그날 그림일기에 한 줄 남는다
const TRE=[['shell','아주 오래전, 이곳은 바다였대요.'],['coin','옛날 사람들이 쓰던 돈이에요. 가운데 구멍에 끈을 꿰었어요.'],['marble','누가 잃어버린 구슬일까요? 속에 무늬가 빙글 돌아요.'],['button','어느 눈사람이 떨어뜨린 단추예요. 전에도 누가 다녀갔나 봐요.'],['shard','옛날 그릇의 조각이에요. 빗살 같은 무늬가 있어요.'],['fern','돌에 찍힌 고사리예요. 공룡도 이 풀을 보았대요.'],
 ['leafs','나뭇잎이 돌이 되었어요. 잎맥까지 그대로예요.'],['tooth','상어의 이빨이에요. 상어는 이빨이 평생 새로 나요.'],['trilo','공룡보다 훨씬 먼저 바다에 살던 친구예요.'],['egg','공룡의 알이에요. 속에는 무엇이 들어 있었을까요?'],['amber','나무의 진이 굳은 보석이에요. 작은 벌레가 잠들어 있어요.'],['key','무엇을 여는 열쇠일까요? 아무도 몰라요.'],
 ['gold','반짝반짝 금이에요. 아주 무겁고 녹슬지 않아요.'],['gem_v','보랏빛 수정이에요. 땅속에서 아주 천천히 자라요.'],['gem_g','풀빛 보석이에요. 깊은 땅속의 열이 만들었어요.'],['gem_r','빨간 보석이에요. 세상에서 손꼽히게 단단해요.'],['meteor','하늘에서 떨어진 돌이에요. 별의 조각일지도 몰라요.'],['gem_d','가장 단단한 보석이에요. 숯과 같은 것으로 이루어져 있대요.']];
let tres=[],planted=0,scanC=new Uint16Array(64),scanP=new Uint16Array(64),gotTre=[],firsts=[];
const treLine=()=>{if(!gotTre.length)return'';const l=gotTre[gotTre.length-1];return` 땅속에서 ${gotTre.join(', ')}${bat(l)?'을':'를'} 찾았다.`;};
const pickTre=i=>{const U=TRE.filter(t=>!SAVE.tr.includes(t[0])),A=!U.length?TRE:U.slice(0,Math.min(U.length,4));return A[((night.seed||1)*7+i*13)%A.length][0];};
function stepTre(){for(const t of tres){const d=Math.hypot(t.x-Me.x,t.y-Me.y);
  if(!t.st){if(d<50&&reg){const m=cellIn(reg,t.x,t.y);if(!solid(m)&&m!==16){t.st=1;t.t=0;Snd.star();for(let k=0;k<10;k++)spark(t.x,t.y,(Math.random()-.5)*1.6,-Math.random()*1.4,18,34,.04);}}
   if(d<64&&(frameN+t.i*23)%64===0){if(d<40&&!SAVE.tr.length)tell('glint','흙 너머에서 뭔가 반짝여요! 병으로 파 볼까요?',0,60000);spark(t.x+(Math.random()-.5)*3,t.y+(Math.random()-.5)*3,0,0,18,20,0);spark(t.x,t.y,0,-.06,17,26,0);if(d<34)Snd.chime(t.x);}}
  else if(t.st===1){t.t++;if(d<11&&t.t>20){t.st=2;const k=t.k,fresh=!SAVE.tr.includes(k);joy(t.x,t.y-4,'gift');Me.happy=150;Snd.note();
    if(fresh){SAVE.tr.push(k);gotTre.push(ORN[k]);giveOrn(k);save();toast(`${ORN[k]}. ${TRE.find(q=>q[0]===k)[1]}`,0,6200);}else{strokes.push({s:[t.x-4,t.y-6,t.x+4,t.y-6],b:[4,1,19,0]});discover(19,1);toast(`${ORN[k]}${bat(ORN[k])?'을':'를'} 또 찾았어요. 별가루가 와르르!`,19,3600);}}}}
  tres=tres.filter(t=>t.st<2);}
function drawTre(){for(const t of tres)if(t.st===1){glow(t.x,t.y-4,20+Math.sin(time*3)*3);gpu.sprite(TX['tr_'+t.k],X(t.x),Y(t.y-4+Math.sin(time*2.2+t.i)*.8),11*SC,11*SC,{mid:1});}}

// ── 처음 해 본 일: 상도 도장도 없다. 그날 그림일기에 아이의 말투로 한두 줄 남을 뿐이다 ──
const FIRST={rain:'비구름을 그렸더니 땅속에 비가 내렸다.',rainbow:'땅속에 무지개를 띄웠다.',tree:'도토리에 물을 줬더니 나무가 쑥쑥 자랐다.',frost:'수증기가 얼음에 닿아 얼음꽃이 피었다.',bulb:'찌릿한 것으로 전구에 불을 켰다.',lava:'뜨거운 용암을 멀리서 구경했다.',crystal:'반짝이는 수정을 봤다.',small:'불 옆에서 몸이 아주 작아졌다.',giant:'눈을 잔뜩 먹고 왕눈사람이 됐다.',ride:'작아진 몸으로 김을 타고 둥실 떠올랐다.',warm:'따뜻한 물에 몸을 담갔더니 조금 녹았다.',crash:'받치던 것을 파냈더니 덩어리가 쿵 하고 떨어졌다.',bounce:'젤리 위에서 통통 뛰었다.',bell:'종을 울렸더니 딩동댕 소리가 났다.',top:'팽이를 돌려 땅을 팠다.',deep:'땅속 맨 아래까지 내려가 봤다.',sky:'나무보다 높이 날아 봤다.',zap:'찌릿해서 깜짝 놀랐다.',soot:'불꽃놀이에 얼굴이 까매졌다.',
 bug33:'지렁이가 흙 속을 꼬물꼬물 지나갔다.',bug34:'반딧불이가 길을 비춰 줬다.',bug50:'꽃을 찾아 나비가 왔다.',bug51:'물풀 사이로 송사리가 왔다.',bug52:'이끼 위로 달팽이가 기어 왔다.'};
function mark(k,n=1){const was=SAVE.mk[k]||0;SAVE.mk[k]=was+n;if(!was&&FIRST[k]&&started)firsts.push(FIRST[k]);if(k==='bounce'){const f=FR[0];if(f&&f.wish==='bounce'&&f.met&&!f.ok&&Math.hypot(f.x-Me.x,f.y-Me.y)<170)f.bn=(f.bn||0)+1;}}
const once=k=>{if(!SAVE.mk[k])mark(k);};
const dayLine=()=>(firsts.length?' '+firsts.slice(0,2).join(' '):'')+treLine();

// ── 눈사람 둘레 살피기: 반 초마다 되읽은 칸을 세어, 찾아올 친구와 바탕 소리를 정한다 ──
let scanDeb=false;
function scanNear(){const r=regS.v;if(!r)return;const d=r.d,c=scanC,w=r.w;scanP.set(c);c.fill(0);let lit=0,fall=0,pf=-1,pw=-1,pm=-1;
  let deb=0;for(let i=0;i<d.length;i+=4){const m=d[i];if(m>63)continue;c[m]++;if(d[i+3]&128&&(m===3||m===5||m===37))deb++;if(m===27&&d[i+2]>60)lit++;else if(m===4){if(d[i+w*4]===0)fall++;if(pw<0&&(d[i+4]===47||d[i-4]===47)&&Math.random()<.2)pw=i;}else if(m===15&&Math.random()<.15)pf=i;else if(m===43&&Math.random()<.1)pm=i;}
  if(c[39]>30)once('rain');if(c[40]>40)once('rainbow');if(c[42]>30&&planted&&frameN-planted<7200)once('tree');if(c[44]>30)once('frost');if(lit>4)once('bulb');if(c[35]>40)once('lava');if(c[38]>40)once('crystal');
  if(Me.mass<=14)once('small');if(Me.y<-36)once('sky');if(Me.y>world.H-34)once('deep');if(Me.soot>0)once('soot');if(Me.zap>0)once('zap');
  // 찾아오는 친구들: 꽃에는 나비, 물풀 곁 물에는 송사리, 이끼에는 달팽이
  const at=i=>[r.x+(i>>2)%w,r.y+((i>>2)/w|0)],nb=k=>bugs.filter(b=>b.k===k).length;
  if(pf>=0&&c[15]>=5&&nb(50)<3&&Math.random()<.4)addBug(50,at(pf)[0],at(pf)[1]-14);else if(pw>=0&&c[47]>=8&&nb(51)<5&&Math.random()<.5)addBug(51,...at(pw));else if(pm>=0&&c[43]>=10&&nb(52)<2&&Math.random()<.3)addBug(52,...at(pm));
  // 곁에서 무언가 바뀌면 소리로 알려 준다: 김이 오르고, 깨지고, 수정이 맺히고, 나무가 자라고, 꽃이 피고, 서리가 앉는다
  const up=(m,n)=>c[m]-scanP[m]>=n,dn=(m,n)=>scanP[m]-c[m]>=n;if(scanP[0]+scanP[1]>0){if(up(11,10)&&(c[7]+c[9]+c[35]>0||dn(4,6)))Snd.ev('hiss',(c[11]-scanP[11])/40);if((dn(23,6)&&up(3,4))||(dn(6,8)&&up(5,6))||dn(24,6))Snd.ev('crack');if(up(38,3))Snd.ev('ting');if(up(8,3)&&planted)Snd.ev('creak');if(up(15,2))Snd.ev('pop');if(up(44,5))Snd.ev('frost');}
  if(deb>5&&!scanDeb){Snd.ev('crack');Snd.land(2.6);shake=Math.max(shake,2.5);once('crash');}scanDeb=deb>5; // 떨어진 덩어리가 부서졌다
  if(c[35]>50&&Math.random()<.3)Snd.ev('blub',Math.min(1,c[35]/300));if(fall>2&&c[39]>0)Snd.ev('drip',.5+fall/20);
  const sf=world.surf[clamp(Me.x|0,0,world.W-1)];Snd.place(clamp((Me.y-sf)/Math.max(60,world.H-sf),0,1),Me.wet);Snd.amb(Me.y<sf+8?1:0,Math.min(1,c[35]/260),Math.min(1,fall/30),Math.min(1,(c[7]+c[9])/160));}

// ── 작은 친구들: 나비(50), 송사리(51), 달팽이(52). 만드는 게 아니라 찾아오고, 저마다 세상에 작은 흔적을 남긴다 ──
// 나비는 꽃에서 꽃가루를 묻혀 풀과 잎에 새 꽃을 틔운다. 송사리는 떼 지어 다니며 바닥에 물풀을 심는다. 달팽이는 이끼를 갉아 먹는다
const plant=(x,y,m,R=.8)=>{if(strokes.length<6)strokes.push({s:[x,y,x,y],b:[R,m?1:0,m,0]});};
function stepCritter(b,r){const R=Math.random,nx_=b.px||0,ny_=b.py||0;b.px=b.py=0;
  if(b.k===50){const want=m=>b.pol?(m===14||m===42||m===49):m===15;
   if(b.away){b.y-=.7;b.x+=Math.sin(b.t*.2)*.4;if(--b.away<=0)b.gone=1;return;}
   if(!b.tx||b.t%260===0||b.rest===1){let hit=0;for(let k=0;k<60&&!hit;k++){const x=r.x+4+R()*(r.w-8),y=r.y+4+R()*(r.h-8),m=cellIn(r,x,y);if(want(m)&&!solid(cellIn(r,x,y-2))){b.tx=x;b.ty=y-1.5;b.tm=m;hit=1;}}if(!hit){b.miss=(b.miss||0)+1;b.tm=0;b.tx=Me.x+(R()-.5)*70;b.ty=Me.y-22-R()*22;if(b.miss>5&&!b.pol)b.away=90;}else b.miss=0;}
   if(b.plantN>0){b.plantN--;plant(b.tx,b.ty+1.5,15);}
   if(b.rest>0){b.rest--;return;}const wetc=cellIn(r,b.x,b.y),nx=b.x+clamp((b.tx-b.x)*.03,-.42,.42)+Math.sin(b.t*.23)*.26+nx_,ny=b.y+clamp((b.ty-b.y)*.03,-.38,.38)+Math.cos(b.t*.31)*.32+ny_-(wetc===4?.6:0),m=cellIn(r,nx,ny);
   if(!solid(m)&&m!==4&&m!==35){b.dir=nx>b.x?1:-1;b.x=nx;b.y=ny;}else{b.tx=0;b.y-=.3;}
   if(b.tx&&Math.hypot(b.tx-b.x,b.ty-b.y)<2.2){b.rest=100+R()*120|0;if(b.tm===15)b.pol=1;else if(b.pol&&b.tm){b.pol=0;b.plantN=4;spark(b.x,b.y+1,0,-.1,19,24,0);}}}
  else if(b.k===51){const c=cellIn(r,b.x,b.y),wet=c===4||c===47;b.dir=b.dir||1;if(!wet){b.dry=(b.dry||0)+1;if(!solid(cellIn(r,b.x,b.y+1)))b.y+=.7;else if(b.dry%40===0)b.y-=2;if(b.dry>260)b.gone=1;return;}b.dry=0;
   // 떼: 가까운 송사리들과 방향을 맞추고 가운데로 모인다
   let sx=0,sy=0,sd=0,n=0;for(const o of bugs)if(o!==b&&o.k===51&&Math.abs(o.x-b.x)<22&&Math.abs(o.y-b.y)<14){sx+=o.x;sy+=o.y;sd+=o.dir||1;n++;}
   const dx=b.x-Me.x,dy=b.y-Me.y,near=Math.hypot(dx,dy)<16;if(near)b.dir=dx>0?1:-1;else if(n&&R()<.03)b.dir=sd>=0?1:-1;else if(n&&Math.abs(sx/n-b.x)>12&&R()<.05)b.dir=sx/n>b.x?1:-1;
   const sp=near?.72:.3,nx=b.x+b.dir*sp+nx_,ny=b.y+Math.sin(b.t*.06+b.a)*.13+(n?clamp((sy/n-b.y)*.01,-.08,.08):0)+ny_,m=cellIn(r,nx+b.dir*2,ny),okc=q=>q===4||q===47;
   if(okc(m)){b.x=nx;if(okc(cellIn(r,nx,ny-1.5))&&okc(cellIn(r,nx,ny+1.5)))b.y=ny;else if(cellIn(r,nx,ny-1.5)!==4)b.y+=.2;else b.y-=.2;}else if(R()<.5)b.dir=-b.dir;else b.y+=R()<.5?.6:-.6;
   if(b.t%420===0&&scanC[47]<140){let y=b.y;while(y<b.y+14&&okc(cellIn(r,b.x,y)))y++;if(y<b.y+14&&solid(cellIn(r,b.x,y))&&cellIn(r,b.x,y-1)===4)plant(b.x,y-1,47,.7);}}
  else{b.dir=b.dir||(R()<.5?1:-1);if(Math.hypot(b.x-Me.x,b.y-Me.y)<10)b.hide=50;if(b.hide>0){b.hide--;return;}if(!solid(cellIn(r,b.x,b.y+1))){b.y+=.5;return;}
   if(b.t%3)return;const ah=cellIn(r,b.x+b.dir*3,b.y);if(ah===43&&b.t%90===0){plant(Math.floor(b.x+b.dir*3)+.5,Math.floor(b.y)+.5,0,.6);b.hide=24;return;}
   const nx=b.x+b.dir*.14+nx_;if(!solid(cellIn(r,nx+b.dir*2,b.y)))b.x=nx;else if(!solid(cellIn(r,nx+b.dir*2,b.y-1))&&!solid(cellIn(r,b.x,b.y-3))){b.x=nx;b.y-=1;}else if(!solid(cellIn(r,nx+b.dir*2,b.y-2))&&!solid(cellIn(r,b.x,b.y-4))){b.x=nx;b.y-=2;}else b.dir=-b.dir;if(R()<.002)b.dir=-b.dir;}}
// 같은 무리끼리는 겹치지 않게 살짝 밀어내고, 반딧불이는 곁의 불빛과 깜빡임을 맞춰 간다
function sepBugs(){for(let i=0;i<bugs.length;i++){const a=bugs[i];if(a.k===33)continue;for(let j=i+1;j<bugs.length;j++){const b=bugs[j];if(b.k!==a.k)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),R=a.k===52?6:a.k===51?3.4:a.k===34?5:4.5;
   if(a.k===34&&d<34){const q=Math.sin((b.t*.11+(b.ph||0))-(a.t*.11+(a.ph||0)));a.ph=(a.ph||0)+q*.01;b.ph=(b.ph||0)-q*.01;}
   if(d>=R)continue;const ux=d>.01?dx/d:1,uy=d>.01?dy/d:0,p=(R-d)/R*.22;if(a.k===34){a.vx=(a.vx||0)-ux*p*.2;a.vy=(a.vy||0)-uy*p*.2;b.vx=(b.vx||0)+ux*p*.2;b.vy=(b.vy||0)+uy*p*.2;}else{a.px=(a.px||0)-ux*p;a.py=(a.py||0)-uy*p;b.px=(b.px||0)+ux*p;b.py=(b.py||0)+uy*p;}}}}
// 그림: 칸 하나가 점 하나인 픽셀 그림. 글자 하나가 색 하나다
const PIX=(rows,pal)=>mkC(rows[0].length,rows.length,g=>rows.forEach((q,y)=>[...q].forEach((ch,x)=>{if(pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1);}})));
const pxs=(tex,x,y,w,h,flip)=>gpu.sprite(tex,X(Math.round(x)+(w&1?.5:0)),Y(Math.round(y)+(h&1?.5:0)),w*SC*(flip?-1:1),h*SC,{mid:1});
function drawCritter(b){if(b.k===50){const v=b.v??(b.v=(b.t|0)%3),f=b.rest>0?(b.t%80<40?0:2):[0,1,2,1][(b.t>>2)&3];pxs(TX['bf'+v+f],b.x,b.y,[7,5,3][f],5);}
  else if(b.k===51)pxs(TX['mn'+((b.t>>3)&1)],b.x,b.y,7,3,(b.dir||1)>0);
  else pxs(b.hide>0?TX.sn2:TX.sn,b.x,b.y-1.5,6,4,(b.dir||1)>0);}
function moreTex(){const T=(rows,pal)=>gpu.texFrom(PIX(rows,pal));
  [{A:'#ffb347',B:'#fff0b0',C:'#ff7a3d'},{A:'#8fc8ff',B:'#ffffff',C:'#4a86dc'},{A:'#ff9fd0',B:'#fff3a0',C:'#e05a9c'}].forEach((p,i)=>{const P={...p,K:'#3a2a40'};
   TX['bf'+i+0]=T(['AA...AA','ABA.ABA','.AAKAA.','.CCKCC.','..C.C..'],P);TX['bf'+i+1]=T(['.A.A.','AAKAA','.AKA.','.CKC.','.....'],P);TX['bf'+i+2]=T(['.A.','AKA','AKA','CKC','...'],P);});
  const M={B:'#9fd0f0',K:'#1c2a48',W:'#e8f6ff',T:'#5a8ec8'};TX.mn0=T(['.BBB..T','BKBBBTT','.WWW..T'],M);TX.mn1=T(['.BBB...','BKBBBTT','.WWW.T.'],M);
  const S={B:'#f0d8a8',S:'#b0703a',s:'#e0a868',E:'#3a2a20'};TX.sn=T(['..SSS.','E.SsSS','BBSSsS','BBBBBB'],S);TX.sn2=T(['..SSS.','..SsSS','..SSsS','......'],S);
  // 지렁이와 반딧불이도 같은 결의 픽셀 그림으로 바꾼다
  TX.wb=T(['PP','pp'],{P:'#ee8b98',p:'#c8667a'});TX.wh=T(['PPP','KPK','ppp'],{P:'#f59aa6',p:'#d87888',K:'#2b1a2a'});TX.fly=T(['KK.','.KY'],{K:'#2a2a3a',Y:'#fff27a'});
  for(const t of TRE)TX['tr_'+t[0]]=gpu.texFrom(ornC(t[0]));}

// ── 친구의 대답: 소원 방에 무엇을 그리느냐에 따라 친구가 한마디씩 한다. 같은 말은 하룻밤에 한 번만 ──
// hot: 불이 가까이, cold: 눈과 얼음이 수북이, wet: 물에 잠김, nice: 꽃이나 무지개. 제 소원인 것에는 놀라지 않는다
const RX={rabbit:{hot:'앗 뜨거! 달에는 불이 없단 말이야!',wet:'으앗, 귀가 젖었어!',nice:'우와, 예쁘다! 달에 가져가고 싶어.'},fish:{hot:'뻐끔! 물이 끓겠어!',cold:'뻐끔… 얼면 헤엄을 못 쳐.',nice:'뻐끔뻐끔, 반짝반짝해!'},deer:{hot:'으음… 벌써 여름이야…?',cold:'에취… 이불이 차가워…',wet:'어푸… 봄비야…?',nice:'음… 좋은 냄새…'},
 mint:{cold:'뿌… 코가 더 막혀…',wet:'뿌우! 코로 물 뿜기!',nice:'뿌우~ 예쁘다!'},boat:{hot:'불이야! 배에 불이 붙으면 큰일이다!',cold:'으으, 갑판이 얼겠구나.',nice:'오오, 좋은 구경이로다!'},cat:{hot:'…뜨, 뜨겁잖아. 놀란 거 아니야.',cold:'…차가워. 싫진 않아.',wet:'…물은 싫어!',nice:'…예쁘네. 조금.'},
 jelly:{hot:'꾸울렁! 녹는다, 녹는다!',cold:'꾸울렁. 얼린 젤리도 맛있다.',wet:'꾸울렁. 물렁물렁해진다.',nice:'꾸울렁. 눈으로도 배부르다.'},fairy:{hot:'어머, 우산이 타겠어요!',cold:'눈송이도 톡톡 소리가 나네요.',wet:'우산이 있어서 괜찮아요!',nice:'어머나, 고와라!'},tiger:{cold:'으으… 이불… 드르렁',wet:'어푸푸! …드르렁',nice:'음냐… 예쁜 꿈…'}};
const RXSKIP={snow:'cold',fairy:'cold',pool:'wet',raise:'wet',weed:'wet',flower:'nice',rainbow:'nice',steam:'hot',frost:'hot',boom:'hot',light:'hot',lantern:'hot'};
let rxAt=0;
function stepReact(){const f=FR[0];if(!f||f.last||!f.met||f.x===undefined||!$('say').hidden||frameN-rxAt<420)return;const r=f.reg?.v,L=RX[f.k];if(!r||!L||Math.hypot(f.x-Me.x,f.y-Me.y)>130)return;
  let hot=0,cold=0,wet=0,nice=0;for(let y=-f.h-2;y<=2;y+=2)for(let x=-11;x<=11;x+=2){const m=cellIn(r,f.x+x,f.y+y);if(m===7||m===9||m===35||m===32)hot++;else if(m===5||m===6||m===31)cold++;else if(m===4)wet++;else if(m===15||m===40)nice++;}
  const n=((f.h+4)>>1)*12,k=hot>4?'hot':wet>n*.5?'wet':cold>n*.3?'cold':nice>5?'nice':0;if(!k||!L[k]||RXSKIP[f.wish]===k||(f.rx||(f.rx={}))[k])return;f.rx[k]=1;rxAt=frameN;if(k==='nice')f.joy=70;else f.zap=Math.max(f.zap||0,36);say(PAL[f.k].name,L[k],'',f.k,null,f);}

// ── 종소리: 눈사람 가까이에서 방금 울린 종을 찾아 소리를 낸다. 높이 3칸마다 한 음씩 올라간다 ──
// 우산 요정의 둘째 소원은 몇 번 울렸느냐가 아니라, 높이가 다른 종을 몇 가지나 울렸느냐를 듣는다
function stepBells(){const r=regS.v;if(!r)return;const d=r.d;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]===46&&d[i+2]>=244){const nt=Math.floor((world.H-(r.y+((i>>2)/r.w|0)))/3);Snd.bell(nt);once('bell');const f=FR[0];if(f&&f.wish==='bell'&&f.met&&!f.ok&&Math.hypot(f.x-Me.x,f.y-Me.y)<170){(f.nts||(f.nts=new Set())).add(((nt%14)+14)%14);f.bn=f.nts.size;}if(++n>3)break;}}

// ── 밤하늘: 밤마다 달이 차오르고, 눈이 내리고, 깊은 밤에는 오로라가 뜬다 ── [달의 참, 오로라, 눈, 바람]
const skyOf=n=>n.last?[1,.9,.5,.3]:n.free?[.3+((n.seed||0)%8)/10,(n.seed||0)%3===0?.8:0,n.w==='함박눈'?1:.25+((n.seed||0)%4)*.15,((n.seed||0)%5-2)*.3]:[[.22,0,.55,.2],[.3,0,.3,-.3],[.4,0,.25,.2],[.5,0,.2,.1],[.6,0,.35,-.5],[0,.55,.15,0],[.8,.35,.3,.3],[.9,.75,.95,-.2],[1,1,.45,.2]][n.n]||[.5,0,.3,0];

// ── 지도: 다녀온 곳만 그려진다 ──
let seenT=null,seenW=0;
function seeTick(){const W=Math.ceil(world.W/16),H=Math.ceil(world.H/16);if(!seenT||seenT.length!==W*H){seenT=new Uint8Array(W*H);seenW=W;}const vw=cv.width/SC,vh=cv.height/SC;for(let y=Math.max(0,cam.y/16|0);y<=Math.min(H-1,(cam.y+vh)/16|0);y++)for(let x=Math.max(0,cam.x/16|0);x<=Math.min(W-1,(cam.x+vw)/16|0);x++)seenT[y*W+x]=1;}
const mapHTML=()=>`<p class="own">${esc(TT(night.t))}의 지도</p><canvas id="mapc"></canvas><p class="emp">다녀온 곳만 그려져요. 하얀 점이 눈사람, 별이 친구, 나무가 겨울나무예요.</p>`;
function mapDraw(){const c=$('mapc');if(!c||!gpu.gl||lost)return;const W=world.W>>2,H=world.H>>2,d=gpu.readAll().d,g=c.getContext('2d');c.width=W;c.height=H;{const z=Math.min((c.parentNode.clientWidth-8)/W,innerHeight*.56/H);c.style.width=W*z+'px';c.style.height=H*z+'px';}const im=g.createImageData(W,H),p=im.data,hx=q=>[1,3,5].map(o=>parseInt(q.slice(o,o+2),16)),CC=COLS.map(q=>hx(q[0])),sk=hx(night.sky[1]);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((y*4+1)*world.W+x*4+1)*4,m=d[i],o=(y*W+x)*4,see=seenT&&seenT[(y>>2)*seenW+(x>>2)];let q;
    if(!see)q=(x+y)%6<1?[214,203,176]:[232,223,200];else if(m===16)q=[60,50,48];else if(m)q=CC[m]||[128,128,128];else q=world.wall[(y*4+1)*world.W+x*4+1]?[92,62,44]:sk;p[o]=q[0];p[o+1]=q[1];p[o+2]=q[2];p[o+3]=255;}
  g.putImageData(im,0,0);const dot=(x,y,r,q,l='#262433')=>{g.fillStyle=l;g.beginPath();g.arc(x/4,y/4,r+1.3,0,7);g.fill();g.fillStyle=q;g.beginPath();g.arc(x/4,y/4,r,0,7);g.fill();};
  const tx=world.tree/4,ty=world.surf[world.tree]/4;g.fillStyle='#1f5434';g.beginPath();g.moveTo(tx,ty-26);g.lineTo(tx+10,ty);g.lineTo(tx-10,ty);g.fill();g.fillStyle='#ffd23f';g.fillRect(tx-1.5,ty-28,3,3);
  const f=FR[0];if(f&&f.x!==undefined&&(f.met||f.ok)){g.save();g.translate(f.x/4,(f.y-10)/4);g.lineJoin='round';g.lineWidth=2.4;g.strokeStyle='#262433';const s=poly(0,0,7,.5);g.stroke(s);g.fillStyle='#ffd23f';g.fill(s);g.restore();}
  for(const e of EX)if(e.kind==='gift'&&!e.open&&seenT[(e.y>>4)*seenW+(e.x>>4)])dot(e.x,e.y-5,2.4,'#d8412f');for(const t of tres)if(t.st===1)dot(t.x,t.y,2.4,'#6fd0ff');
  dot(Me.x,Me.y-6,3.4,'#ffffff');g.fillStyle='#d01818';g.fillRect(Me.x/4-3,Me.y/4-2,6,1.6);}

// ── 설정에 끼우는 것: 왼손 놀이, 흔들림 줄이기, 방학 기록 내보내기와 불러오기 ──
const applySet=()=>{document.body.classList.toggle('lefty',!!SAVE.left);};
function moreSet(s){if(s==='left'||s==='calm'){SAVE[s]=!SAVE[s];save();applySet();openBook('set');return true;}
  // 내보내기는 글로 보여 주고 복사하게 한다. 파일 내려받기가 막힌 곳(다른 화면 안에 끼워진 때)에서도 되게 하려는 것이다
  const TA='style="width:100%;height:130px;border:2px solid #d5cfbf;border-radius:12px;padding:10px;font:13px/1.45 ui-monospace,monospace;user-select:text;-webkit-user-select:text;touch-action:auto;resize:none"';let framed=true;try{framed=self!==top;}catch(_){}
  if(s==='save'){show('card',`<div class="sh mid"><h2>방학 기록 내보내기</h2><p>아래 글이 방학 기록이에요. 복사해서 메모나 편지에 붙여 두었다가, 다른 기기의 '방학 기록 불러오기'에 붙여 넣으면 이어서 할 수 있어요. 적어 둔 반과 이름, 그림일기도 함께 들어 있으니 가족끼리만 나눠 주세요.</p><textarea id="bx" readonly aria-label="방학 기록" ${TA}></textarea><div class="row"><button class="btn" id="bc">복사하기</button>${framed?'':'<button class="btn gr" id="bd" style="margin:0">파일로 받기</button>'}<button class="btn dim" id="bq">닫기</button></div></div>`);const t=JSON.stringify(SAVE);$('bx').value=t;$('bq').onclick=()=>$('card').hidden=true;
    $('bc').onclick=()=>{const ok=()=>$('bc').textContent='복사했어요';(navigator.clipboard?.writeText(t)||Promise.reject()).then(ok,()=>{$('bx').select();$('bc').textContent=document.execCommand('copy')?'복사했어요':'글을 길게 눌러 복사해 주세요';});};
    if($('bd'))$('bd').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=`${TT('{의}')}-겨울방학-기록.json`;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);};return true;}
  if(s==='load'){show('card',`<div class="sh mid"><h2>방학 기록 불러오기</h2><p>내보낸 글을 아래에 붙여 넣거나 기록 파일을 골라 주세요. 지금 이 기기의 기록은 불러온 기록으로 바뀌어요.</p><textarea id="bx" aria-label="방학 기록 붙여 넣기" placeholder="여기에 붙여 넣기" ${TA}></textarea><p id="be" role="status" style="color:#c43d2f;min-height:1.4em;margin:0"></p><div class="row"><button class="btn" id="bl">불러오기</button><button class="btn gr" id="bf" style="margin:0">파일 고르기</button><button class="btn dim" id="bq">닫기</button></div></div>`);$('bq').onclick=()=>$('card').hidden=true;
    $('bf').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json,text/plain';i.onchange=()=>{const f=i.files[0];if(f)f.text().then(t=>{$('bx').value=t;});};i.click();};
    $('bl').onclick=()=>{try{const o=JSON.parse($('bx').value.trim());if(!o||o.v!==2||!Array.isArray(o.found))throw 0;localStorage.setItem(SKEY,JSON.stringify(o));location.reload();}catch(_){$('be').textContent='방학 기록이 아니에요. 내보낸 글을 처음부터 끝까지 붙여 넣어 주세요.';}};return true;}
  return false;}
applySet();
// 함께 가는 친구들의 귀띔에 새 재료 이야기를 보탠다
for(const [k,t] of Object.entries({rabbit:'도토리를 땅에 놓고 물을 주면 나무가 된대!',fish:'물 위에 홀씨를 뿌리면 물풀이 자라. 뻐끔!',deer:'씨앗을 흙 위에 두면… 풀이 돋아…',mint:'수증기가 얼음에 닿으면 얼음꽃이 펴. 뿌우!',boat:'용암이 물을 만나면 까만 돌이 된다!',cat:'…비구름에 별가루를 뿌리면 무지개가 뜬대.',jelly:'찰흙에 슬러시. 젤리 맛이다. 꾸울렁.',fairy:'구리에 불을 대면 종이 돼요. 딩동!',tiger:'소금에 물을 부으면 반짝이는 수정이 자라!'}))PAL[k].tip.push(t);
// ── 밤을 열 때, 한 틱마다, 한 화면마다 ──
function initMore(){tres=(world.tre||[]).map(([x,y],i)=>({x,y,i,k:pickTre(i),st:0,t:0}));planted=0;seenT=null;gotTre=[];firsts=[];rxAt=0;gpu.wx=skyOf(night);}
function stepMore(){stepBells();stepTre();if(rubs.size&&mode==='draw'&&sel===41)planted=frameN;for(let i=bugs.length-1;i>=0;i--)if(bugs[i].gone)bugs.splice(i,1);
  if(frameN%4===1)sepBugs();if(frameN%30===7)scanNear();if(frameN%20===3)seeTick();if(frameN%28===13)stepReact();}
function drawMore(){drawTre();}
