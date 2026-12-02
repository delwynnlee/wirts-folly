const fs=require("fs");
// node tests/engine.test.js [path/to/index.html]
const src=fs.readFileSync(process.argv[2]||require("path").join(__dirname,"..","index.html"),"utf8");
const script=src.split("<script>")[1].split("</script>")[0];
try{new Function(script);console.log("whole script parses: ok")}catch(e){console.log("SYNTAX ERROR",e.message);process.exit(1)}
const eng=require("./engine-source")(process.argv[2]);
const E={};
new Function("E",eng+";Object.assign(E,{genuine,check,make,queue,act,settle,review,arrive,morning,appr,raidRisk,TAKE,RENT,rng,iname});")(E);
// 1) every generated seller verifies, and every tell points at something on the card
const R=E.rng(4242);
const kinds={1:["honest","desperate","forger"],2:["honest","desperate","forger"],3:["honest","desperate","forger"],4:["honest","desperate","forger","duper"],5:["honest","desperate","forger","duper","thief","lapsed"],6:["honest","desperate","forger","duper","thief","lapsed","scarred"],7:["honest","desperate","forger","duper","thief","lapsed","scarred"]};
const led=[];for(let i=0;i<12;i++){const it=E.genuine(R,6);led.push({k:it.k,day:1,who:"X",it,v:[]})}
let made=0,bad=0,badField=0;
const onCard=(c,f)=>f=="b"||f=="k"||(f=="lic"&&!!c.lic)||(f=="d"&&Array.isArray(c.it.d))||(f[0]=="w"&&+f.slice(1)<c.it.w.length)||(f[0]=="l"&&+f.slice(1)<c.it.l.length);
for(let n=0;n<700;n++)for(let day=1;day<=7;day++)for(const k of kinds[day]){
  const c=E.make(R,k,day,new Set(),led);if(!c){bad++;continue}made++;
  const v=E.check(c.it,c.lic,day,led),one=v.length==1&&v[0];
  const ok={honest:!v.length,desperate:!v.length,forger:one&&one.c&&one.r<=Math.min(day,6),duper:one&&one.r==4,thief:one&&one.stolen,lapsed:one&&one.r==5&&!one.c,scarred:one&&one.scar}[k];
  if(!ok){bad++;if(bad<4)console.log("BAD",k,day,JSON.stringify(c),v)}
  for(const x of v){if(!x.f.length||!x.f.every(f=>onCard(c,f))){badField++;if(badField<4)console.log("BAD FIELD",JSON.stringify(c.it),x)}}
}
console.log({made,bad,badField});
require("node:assert/strict").equal(bad+badField,0,"All generated sellers must have exactly their intended result and visible tells");
// 2) weeks with bots
let seedr=99;const rand=()=>(seedr=seedr*16807%2147483647)/2147483647;
const offerFor=c=>{const t=E.TAKE[c.kind];let o=Math.ceil(t*c.ask/5)*5;if(t==.5&&o<=t*c.ask)o+=5;return o};
const wrongField=c=>["b","k","d","l0","w0"].find(f=>!c.v.some(x=>x.f.includes(f)))||"k";
const player=({miss,aim,haggle,fence})=>(S,c)=>{const cr=c.v.find(x=>x.c),lg=c.v.find(x=>!x.c);
  if(cr&&fence&&cr.stolen&&S.nib&&E.appr(c)*.6>c.ask&&c.ask<=S.till&&(S.heat+2)<=4){E.act(S,"buy");if(c.done&&c.done.act=="bought")S.buys[S.buys.length-1].route="back";return}
  if(cr&&rand()>miss)return E.act(S,"accuse",rand()<aim?cr.f[0]:wrongField(c));
  if(lg&&lg.r==5&&rand()>miss)return E.act(S,"refuse");
  const p=haggle?offerFor(c):c.ask;
  if(p<=E.appr(c)*(cr||lg?3:1)&&p<=S.till)return haggle?E.act(S,"offer",p):E.act(S,"buy");
  E.act(S,"refuse")};
function run(policy,seed){const S={v:2,seed,day:1,till:300,cit:0,heat:0,nib:false,ledger:[],q:E.queue(1,seed,[]),qi:0,buys:[],night:null,news:"",settled:false,st:{bounty:0,caught:0,seized:0,wrong:0,back:0,orders:0},streak:0,best:0,dn:{nail:0,wrong:0,half:0},fx:[],ui:{},end:""};
 for(let g=0;g<10;g++){for(S.qi=0;S.qi<S.q.length;S.qi++){E.arrive(S);policy(S,S.q[S.qi])}if(S.day==5)S.nib=true;E.settle(S);E.review(S);if(S.end)return S;E.morning(S)}}
const pct=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(p*(s.length-1))]};
const bots=[["perfect",{miss:0,aim:1,haggle:1}],["careful human",{miss:.05,aim:.85,haggle:0}],["average human",{miss:.12,aim:.7,haggle:0}],["sloppy",{miss:.25,aim:.5,haggle:0}],["fence",{miss:0,aim:1,haggle:1,fence:1}]];
for(const [name,cfg] of bots){const ends={},pre=[],ords=[],raids=[];
  for(let i=0;i<2000;i++){const S=run(player(cfg),3000+i);ends[S.end]=(ends[S.end]||0)+1;if(S.end!="suspended")pre.push(S.end=="paid"?S.till+E.RENT:S.till);ords.push(S.st.orders)}
  console.log(name.padEnd(14),JSON.stringify(ends).padEnd(44),"till before rent p10/p25/p50/p90:",[.1,.25,.5,.9].map(p=>pct(pre,p)).join(" / "),"| orders p50",pct(ords,.5))}
