// ───────── 저장: 이 기기의 브라우저 안에만 남는다 ─────────
// at: 지금 몇째 밤(0~8, 9는 눈사람의 방), stars: 모은 별 조각, diary: 그림일기
const SKEY='ttangsok-winter-2',SAVE0=()=>({v:2,at:0,stars:0,found:[5,1],pals:[],parts:[],wear:{hat:'none',nose:'carrot',scarf:'red'},diary:[],cls:'',name:'',music:true,sfx:true,vox:true,ended:false,free:0,seen:0,man:'',asked:false,logo:0,orn:null,inv:[],paint:'',lit:false,fos:{},opened:0,no:[],tips:null,mk:{},stk:[],tr:[],br:1,left:false,calm:false});
let SAVE=SAVE0();try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');if(s&&s.v===2)SAVE={...SAVE0(),...s};}catch(_){}
function save(){try{localStorage.setItem(SKEY,JSON.stringify(SAVE));}catch(_){if(SAVE.diary.length>9){SAVE.diary=SAVE.diary.filter(d=>!d.free).concat(SAVE.diary.filter(d=>d.free).slice(-3));try{localStorage.setItem(SKEY,JSON.stringify(SAVE));}catch(e){}}}}
// 눈사람 이름. {은} {이} {의} {아} {을}이 붙은 자리를 받침에 맞춰 바꾼다
const manName=()=>SAVE.man||'눈사람',bat=w=>{const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0;};
const TT=s=>String(s).replace(/\{([은이의아을]?)\}/g,(_,j)=>{const n=manName(),b=bat(n);return n+({은:b?'은':'는',이:b?'이':'가',의:'의',아:b?'아':'야',을:b?'을':'를'}[j]||'');});
const andJ=w=>w+(bat(w)?'과':'와');
let bookNew=false;
