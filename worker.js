const CENTRAL_PLACES = ["東京","中山","京都","阪神","中京","新潟","福島","小倉","札幌","函館"];
const UPCOMING_DAYS = [
  {date:"2026/5/2", places:["東京","京都","新潟"]},
  {date:"2026/5/3", places:["東京","京都","新潟"]},
  {date:"2026/5/9", places:["東京","京都","新潟"]},
  {date:"2026/5/10", places:["東京","京都","新潟"]}
];
function buildRaceFrames(){
  const out=[];
  for(const day of UPCOMING_DAYS){
    for(const place of day.places){
      for(let i=1;i<=12;i++){
        out.push({race:{date:day.date,place,raceNo:String(i),raceName:`${i}R`,grade:"",condition:"",surface:"",age:"",distance:"",headcount:""},horses:[]});
      }
    }
  }
  return out;
}
const HISTORY_G1_2025 = [
  "フェブラリーステークス","高松宮記念","大阪杯","桜花賞","皐月賞","天皇賞（春）","NHKマイルカップ","ヴィクトリアマイル","オークス","日本ダービー","安田記念","宝塚記念","スプリンターズステークス","秋華賞","菊花賞","天皇賞（秋）","エリザベス女王杯","マイルチャンピオンシップ","ジャパンカップ","チャンピオンズカップ","有馬記念"
].map((name,i)=>({race:{date:"2025",place:"",raceNo:"",raceName:name,grade:"G1",note:"2歳G1除外"},horses:[]}));
const GRADED_2026_DONE = [
  {race:{date:"2026",place:"",raceNo:"",raceName:"2026実施済み重賞DBはここへ追記",grade:"G1/G2/G3"},horses:[]}
];
const ALL_RACES = buildRaceFrames();
function cors(res){
  const h=new Headers(res.headers); h.set("Access-Control-Allow-Origin","*"); h.set("Access-Control-Allow-Methods","GET,POST,OPTIONS"); h.set("Access-Control-Allow-Headers","Content-Type"); return new Response(res.body,{status:res.status,headers:h});
}
function json(data,status=200){ return cors(Response.json(data,{status})); }
function normDate(v=""){return String(v).replace(/-/g,"/").trim();}
function filterRaces(request){
  const url = new URL(request.url);
  const date = normDate(url.searchParams.get("date")||"");
  const place = (url.searchParams.get("place")||"").trim();
  const raceNo = (url.searchParams.get("raceNo")||"").trim();
  const from = (url.searchParams.get("from")||"").trim();
  let races = [...ALL_RACES];
  if(from === "today"){
    // 雛形ではUPCOMING_DAYS全件を返す。実データ化後もこの入口を使用。
    races = races;
  }
  if(date) races = races.filter(r => normDate(r.race.date) === date);
  if(place) races = races.filter(r => r.race.place === place);
  if(raceNo) races = races.filter(r => String(r.race.raceNo) === raceNo);
  return races;
}
export default {
  async fetch(request){
    if(request.method === "OPTIONS") return cors(new Response(null,{status:204}));
    const url = new URL(request.url); const path = url.pathname;
    if(path === "/" || path === "/api/health") return json({ok:true,name:"rev-central-ocr-auto-worker",time:new Date().toISOString()});
    if(path === "/api/history/g1-2025") return json({ok:true,count:HISTORY_G1_2025.length,races:HISTORY_G1_2025});
    if(path === "/api/history/graded-2026-done") return json({ok:true,count:GRADED_2026_DONE.length,races:GRADED_2026_DONE});
    if(path === "/api/schedule/upcoming") return json({ok:true,days:UPCOMING_DAYS,places:CENTRAL_PLACES});
    if(path === "/api/jravan/import") { const races = filterRaces(request); return json({ok:true,count:races.length,races}); }
    return json({ok:false,error:"not found",paths:["/api/health","/api/jravan/import?from=today","/api/history/g1-2025","/api/history/graded-2026-done","/api/schedule/upcoming"]},404);
  }
};
