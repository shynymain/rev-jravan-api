const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json;charset=utf-8",...cors}})}

const HISTORY_G1_2025_EXCEPT_2YO = [
  { race:{date:"2025/2/23",place:"東京",raceNo:"11",raceName:"フェブラリーステークス",grade:"G1",surface:"ダート",age:"4歳以上",distance:"1600m",headcount:""}, horses:[] },
  { race:{date:"2025/3/30",place:"中京",raceNo:"11",raceName:"高松宮記念",grade:"G1",surface:"芝",age:"4歳以上",distance:"1200m",headcount:""}, horses:[] },
  { race:{date:"2025/4/6",place:"阪神",raceNo:"11",raceName:"大阪杯",grade:"G1",surface:"芝",age:"4歳以上",distance:"2000m",headcount:""}, horses:[] },
  { race:{date:"2025/4/13",place:"阪神",raceNo:"11",raceName:"桜花賞",grade:"G1",surface:"芝",age:"3歳牝",distance:"1600m",headcount:""}, horses:[] },
  { race:{date:"2025/4/20",place:"中山",raceNo:"11",raceName:"皐月賞",grade:"G1",surface:"芝",age:"3歳牡牝",distance:"2000m",headcount:""}, horses:[] },
  { race:{date:"2025/5/4",place:"京都",raceNo:"11",raceName:"天皇賞（春）",grade:"G1",surface:"芝",age:"4歳以上",distance:"3200m",headcount:""}, horses:[] },
  { race:{date:"2025/5/11",place:"東京",raceNo:"11",raceName:"NHKマイルカップ",grade:"G1",surface:"芝",age:"3歳牡牝",distance:"1600m",headcount:""}, horses:[] },
  { race:{date:"2025/5/18",place:"東京",raceNo:"11",raceName:"ヴィクトリアマイル",grade:"G1",surface:"芝",age:"4歳以上牝",distance:"1600m",headcount:""}, horses:[] },
  { race:{date:"2025/5/25",place:"東京",raceNo:"11",raceName:"オークス",grade:"G1",surface:"芝",age:"3歳牝",distance:"2400m",headcount:""}, horses:[] },
  { race:{date:"2025/6/1",place:"東京",raceNo:"11",raceName:"日本ダービー",grade:"G1",surface:"芝",age:"3歳牡牝",distance:"2400m",headcount:""}, horses:[] },
  { race:{date:"2025/6/8",place:"東京",raceNo:"11",raceName:"安田記念",grade:"G1",surface:"芝",age:"3歳以上",distance:"1600m",headcount:""}, horses:[] }
];
const GRADED_2026_DONE = [
  { race:{date:"2026/1/5",place:"中山",raceNo:"11",raceName:"中山金杯",grade:"G3",surface:"芝",age:"4歳以上",distance:"2000m",headcount:""}, horses:[] },
  { race:{date:"2026/1/5",place:"京都",raceNo:"11",raceName:"京都金杯",grade:"G3",surface:"芝",age:"4歳以上",distance:"1600m",headcount:""}, horses:[] }
];
const UPCOMING_DAYS = [
  {date:"2026/5/2",places:["東京","京都","新潟"]},
  {date:"2026/5/3",places:["東京","京都","新潟"]},
  {date:"2026/5/9",places:["東京","京都","新潟"]},
  {date:"2026/5/10",places:["東京","京都","新潟"]}
];
function makeEmptyDayRaces(day){
  const out=[]; for(const place of day.places){ for(let i=1;i<=12;i++){ out.push({race:{date:day.date,place,raceNo:String(i),raceName:`${i}R`,grade:"",condition:"",surface:"",age:"",distance:"",headcount:""},horses:[]}); }} return out;
}
const SAMPLE_RACES = [
  { race:{date:"2026/4/25",place:"東京",raceNo:"8",raceName:"4歳以上2勝クラス",grade:"2勝",condition:"定量",surface:"芝",age:"4歳以上",distance:"1600m",headcount:"4"}, horses:[
    {frame:"1",no:"1",name:"アセンブリールーム",last1:"5",last2:"4",last3:"1",odds:"2.0"},
    {frame:"2",no:"2",name:"チャイボーグ",last1:"9",last2:"1",last3:"4",odds:"150.9"},
    {frame:"3",no:"3",name:"スタニングビュー",last1:"1",last2:"5",last3:"9",odds:"40.5"},
    {frame:"4",no:"4",name:"トロピカルティー",last1:"1",last2:"4",last3:"6",odds:"6.5"}
  ]}
];
function allRaces(){ return [...SAMPLE_RACES, ...UPCOMING_DAYS.flatMap(makeEmptyDayRaces), ...HISTORY_G1_2025_EXCEPT_2YO, ...GRADED_2026_DONE]; }
function filterRaces(races,url){
  const date=url.searchParams.get("date"); const place=url.searchParams.get("place"); const raceNo=url.searchParams.get("raceNo"); const from=url.searchParams.get("from");
  let out=[...races]; if(from==="today") out=UPCOMING_DAYS.flatMap(makeEmptyDayRaces);
  if(date) out=out.filter(r=>r.race.date===date||r.race.date.replaceAll("/","-")===date);
  if(place) out=out.filter(r=>r.race.place===place);
  if(raceNo) out=out.filter(r=>r.race.raceNo===raceNo);
  return out;
}
export default { async fetch(request){
  if(request.method==="OPTIONS") return new Response(null,{headers:cors});
  const url=new URL(request.url); const path=url.pathname;
  if(path==="/"||path==="/api/health") return json({ok:true,name:"rev-full-auto-idle-worker",time:new Date().toISOString()});
  if(path==="/api/history/g1-2025") return json({ok:true,category:"2025 G1 excluding 2yo",count:HISTORY_G1_2025_EXCEPT_2YO.length,races:HISTORY_G1_2025_EXCEPT_2YO});
  if(path==="/api/history/graded-2026-done") return json({ok:true,category:"2026 graded done scaffold",count:GRADED_2026_DONE.length,races:GRADED_2026_DONE});
  if(path==="/api/schedule/upcoming") return json({ok:true,days:UPCOMING_DAYS});
  if(path==="/api/jravan/import") { const races=filterRaces(allRaces(),url); return json({ok:true,count:races.length,races}); }
  return json({ok:false,error:"not found",paths:["/api/health","/api/jravan/import?from=today","/api/history/g1-2025","/api/history/graded-2026-done","/api/schedule/upcoming"]},404);
}};
