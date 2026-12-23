// ───────── 재료 30가지: 찾는 것 12, 만드는 것 18 ─────────
// d 밀도(255는 제자리), k: s고체 p가루 l액체 g기체 c구름(지나갈 수 있음) v식물 x생물
const M_=[
 ['air','',10,'g','#000000'],
 ['dirt','흙',255,'s','#8a5734 #865331 #93603a #8d5a36 #9c6841 #85522f #91603a #a87149','어디에나 있는 든든한 흙'],
 ['stone','돌',255,'s','#6b625d #665d58 #716863 #6e6560 #7a716b #635a56 #8d837b #9b8f86','단단해서 천천히 지워져요'],
 ['sand','모래',60,'p','#d9b45a #d2ab50 #debb65 #c69d45 #d9b45a #e3c273 #d5ae53 #bd9540','사르르 쌓여요'],
 ['water','물',40,'l','#3f86dc','흐르고, 차오르고, 출렁여요'],
 ['snow','눈',30,'p','#f1f5fd #e6edf9 #f8fafe #dbe5f5 #eef3fb #f5f8fd #e2eaf7 #ffffff','눈사람이 커져요'],
 ['ice','얼음',255,'s','#a9dcf0 #9fd3ea #b7e4f5 #98cce6 #c4ecf9 #a5d8ee #8fc4e0 #d5f4fc','미끌미끌 꽁꽁'],
 ['fire','불',4,'g','#ffb02e #ff8f1f #ffd35a #ff7a1a #ffc443 #ff9c24 #ffe07a #ff8420','활활! 여러 가지를 바꿔 놓아요'],
 ['wood','나무',255,'s','#7a4e2c #744927 #825633 #7a4e2c #6a4120 #8b5e38 #774b29 #7e5230','불이 붙으면 오래 타요'],
 ['ember','숯불',255,'s','#ff7a2a #e85d1a #ff9440 #c94814 #ff7a2a #ffa858 #d8521a #f56c22','오래오래 따끈해요'],
 ['char','숯',45,'p','#35313b #3b3742 #302c36 #423d4a #35313b #4a4553 #322e38 #3e3946','까맣고 가벼운 조각'],
 ['steam','수증기',2,'g','#dbe8f0 #cfdfe9 #e4eff5 #dbe8f0 #c9dae6 #eaf3f8 #dbe8f0 #d3e2ec','폴폴 올라가 다시 물방울이 돼요'],
 ['smoke','연기',3,'g','#5d5660 #554e58 #655e68 #5d5660 #4f4852 #6b646e #5d5660 #59525c'],
 ['seed','씨앗',55,'p','#a5813f #977236 #b18f4e #876430 #a5813f #bd9a5a #9b783b #ab8847','물을 기다리고 있어요'],
 ['vine','덩굴',255,'v','#3f8a45 #38803e #48964e #32763a #3f8a45 #55a35b #3b8441 #449049','쑥쑥 자라요. 타고 오를 수 있어요'],
 ['flower','꽃',255,'v','#ff6fae #ff9a3d #ffd84a #c58bff #ff5d73 #ff8ed0 #ffffff #7fc8ff'],
 ['rock','',255,'s','#2a2320 #2d2622 #282120 #312925 #2a2321 #2f2723 #262020 #342b27'],
 ['spore','홀씨',22,'p','#c9a6d8 #bf9ad0 #d3b3e1 #b58ec7 #c9a6d8 #ddc2e9 #bb94cc #cdabdb','바람 타고 온 아주 작은 씨'],
 ['copper','구리',255,'s','#d27a45 #c86f3c #dd8852 #bb6433 #e59a66 #d27a45 #c4703e #eaa87a','찌릿한 것이 지나가는 길'],
 ['star','별가루',58,'p','#ffe873 #ffe05a #fff3a8 #ffd23f #ffe873 #fffbd8 #ffda50 #fff0a0','별에서 떨어진 반짝이'],
 ['clay','찰흙',255,'s','#b8715a #b06a53 #c07b64 #a8624c #b8715a #c98670 #ac6750 #bc7660','조물조물 붙어요. 물이 새지 않아요'],
 ['wet','젖은 모래',255,'s','#a98642 #a27f3c #b18e4b #997636 #a98642 #b99757 #9f7c3a #ad8a46','무너지지 않고 착 붙어요'],
 ['slush','슬러시',38,'l','#b9d9ee','질척질척. 추우면 얼음, 따뜻하면 물'],
 ['glass','유리',255,'s','#c8ebe8 #bde2df #d4f2ef #b3dad7 #e0f8f6 #c8ebe8 #b9dfdc #ecfcfa','속이 비쳐요. 물을 담아 볼까요?'],
 ['pot','도자기',255,'s','#efe8d8 #e6decc #f6f0e3 #ddd4c0 #efe8d8 #fbf7ee #e2d9c6 #f2ecde','뜨거워도 끄떡없어요'],
 ['scloud','눈구름',255,'c','#e8eef8 #dde5f3 #f2f6fc #d3ddee #e8eef8 #fafcff #d9e2f1 #edf2fa','그린 자리에서 눈이 내려요'],
 ['tcloud','번개구름',255,'c','#6a6f94 #60658a #757a9f #575c80 #6a6f94 #8085aa #5c6186 #70759a','우르릉… 번쩍!'],
 ['bulb','전구',255,'s','#f3e6b0 #ebdca2 #f9efc4 #e2d294 #f3e6b0 #fff8dc #e7d79b #f6eab9','찌릿하면 환하게 켜져요'],
 ['spark','불꽃가루',50,'p','#e0507a #4a86dc #f0c23c #4cb06e #e0507a #9466d2 #f0803a #46b0c4','길게 그리고 끝에 불을 붙여 봐요'],
 ['mold','곰팡이',255,'v','#a9d3c0 #9dc8b4 #b6dfcd #92bda9 #c2e8d8 #a9d3c0 #99c4b0 #d0f1e3','나무를 폭신한 흙으로 돌려보내요'],
 ['shroom','빛버섯',255,'v','#6fe3d0 #5fd4c4 #84efdd #58c7b8 #f3ead8 #9bf6e7 #69dccb #e8dcc6','어두울수록 예뻐요'],
 ['fairy','요정눈',31,'p','#dfe6ff #cfd9ff #eef1ff #c2ceff #dfe6ff #ffffff #d6deff #e6ebff','절대 녹지 않는 눈'],
 ['boom','',5,'g','#fff4c0 #ffb347 #ff6f91 #7fd0ff #ffe066 #b79cff #8ff0b0 #ffffff'],
 ['worm','지렁이',0,'x','#ee8b98','흙 속을 꼬물꼬물. 지나간 흙은 기름져요'],
 ['fly','반딧불이',0,'x','#d8ff7a','깜빡깜빡 따라다녀요'],
];
const MAT={},MNAME=[],DENS=[],COLS=[],KND=[],DESC=[];M_.forEach((m,i)=>{MAT[m[0]]=i;MNAME[i]=m[1];DENS[i]=m[2];KND[i]=m[3];const c=m[4].match(/#(?:[0-9a-f] ?){6}/g).map(q=>q.replace(/ /g,''));COLS[i]=Array.from({length:8},(_,k)=>c[k%c.length]);DESC[i]=m[5]||'';});
const NCELL=33; // 여기까지가 GPU 칸에 들어가는 재료
const CAN=[1,2,3,4,5,6,8,7,13,17,18,19, 20,21,22,11,23,9,14,24,25,26,27,10,28,29,30,33,34,31];
// 두 가지를 섞으면. hid: 숨은 조합
const REC=[['dirt','water','clay'],['sand','water','wet'],['snow','water','slush'],['water','fire','steam'],['sand','fire','glass'],['wood','fire','ember'],['seed','water','vine'],['clay','fire','pot'],['steam','snow','scloud'],
 ['scloud','steam','tcloud',1],['glass','copper','bulb',1],['ember','water','char',1],['char','star','spark',1],['spore','wood','mold',1],['mold','water','shroom',1],['dirt','vine','worm',1],['shroom','star','fly',1],['star','snow','fairy',1]].map(r=>({a:MAT[r[0]],b:MAT[r[1]],o:MAT[r[2]],hid:!!r[3]}));
const ALSO=[['ice','fire','water'],['snow','fire','water'],['slush','fire','water'],['ice','water','water']].map(r=>({a:MAT[r[0]],b:MAT[r[1]],o:MAT[r[2]]})); // 이미 아는 결과
const findRec=(x,y)=>REC.concat(ALSO).find(r=>(r.a===x&&r.b===y)||(r.a===y&&r.b===x));
