const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
function json(data, status=200){ return new Response(JSON.stringify(data), {status, headers: {"content-type":"application/json; charset=utf-8", ...cors}}); }

const G1_2025 = [
"フェブラリーステークス","高松宮記念","大阪杯","桜花賞","皐月賞","天皇賞（春）","NHKマイルカップ","ヴィクトリアマイル","オークス","日本ダービー","安田記念","宝塚記念","スプリンターズステークス","秋華賞","菊花賞","天皇賞（秋）","エリザベス女王杯","マイルチャンピオンシップ","ジャパンカップ","チャンピオンズカップ","有馬記念"
].map(name=>({
  race:{date:"2025",place:"",raceNo:"",raceName:name,grade:"G1",note:"2歳G1除外"},
  horses:[],
  result:{first:{no:"",name:""},second:{no:"",name:""},third:{no:"",name:""}},
  payout:{umaren:{combination:"",yen:""},sanrenpuku:{combination:"",yen:""}},
  status:"needs_result_input"
}));

const GRADED_2026_DONE = [
  {
    race:{date:"2026",place:"",raceNo:"",raceName:"2026実施済み重賞DBはここへ追記",grade:"G1/G2/G3"},
    horses:[],
    result:{first:{no:"",name:""},second:{no:"",name:""},third:{no:"",name:""}},
    payout:{umaren:{combination:"",yen:""},sanrenpuku:{combination:"",yen:""}},
    status:"needs_result_input"
  }
];

const PLACES = ["東京","京都","新潟"];
function makeUpcoming(){
  const races=[];
  for(const date of ["2026/5/2","2026/5/3","2026/5/9","2026/5/10"]){
    for(const place of PLACES){
      for(let i=1;i<=12;i++){
        races.push({race:{date,place,raceNo:String(i),raceName:`${i}R`,grade:"",condition:"",surface:"",age:"",distance:"",headcount:""},horses:[],status:"needs_entries"});
      }
    }
  }
  return races;
}
const UPCOMING = makeUpcoming();

function filterRaces(all, url){
  let out=[...all];
  const date=url.searchParams.get("date");
  const place=url.searchParams.get("place");
  const raceNo=url.searchParams.get("raceNo");
  const from=url.searchParams.get("from");
  if(from==="today"){
    const today=new Date().toLocaleDateString("ja-JP",{timeZone:"Asia/Tokyo"}).replace(/\//g,"/");
    out=out.filter(x=>(x.race.date||"")>=today);
  }
  if(date) out=out.filter(x=>x.race.date===date);
  if(place) out=out.filter(x=>x.race.place===place);
  if(raceNo) out=out.filter(x=>String(x.race.raceNo)===String(raceNo));
  return out;
}

export default {
  async fetch(request) {
    if(request.method==="OPTIONS") return new Response(null,{headers:cors});
    const url=new URL(request.url);
    const path=url.pathname;

    if(path==="/" || path==="/api/health") return json({ok:true,name:"rev-history-graded-template-worker",time:new Date().toISOString()});
    if(path==="/api/history/g1-2025") return json({ok:true,count:G1_2025.length,races:G1_2025});
    if(path==="/api/history/graded-2026-done") return json({ok:true,count:GRADED_2026_DONE.length,races:GRADED_2026_DONE});
    if(path==="/api/schedule/upcoming") return json({ok:true,count:UPCOMING.length,races:UPCOMING});
    if(path==="/api/jravan/import") {
      const races=filterRaces(UPCOMING,url);
      return json({ok:true,count:races.length,races});
    }
    if(path==="/api/all") {
      const races=[...G1_2025,...GRADED_2026_DONE,...filterRaces(UPCOMING,url)];
      return json({ok:true,count:races.length,races});
    }
    return json({ok:false,error:"not found",paths:["/api/health","/api/history/g1-2025","/api/history/graded-2026-done","/api/jravan/import?from=today","/api/all"]},404);
  }
};
