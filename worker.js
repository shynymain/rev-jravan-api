const TWO_YEAR_OLD_KEYWORDS = ["阪神ジュベナイルフィリーズ","朝日杯フューチュリティステークス","ホープフルステークス","全日本2歳優駿"];
const G1_BASE_NAMES_NO_2YO = ["フェブラリーステークス","高松宮記念","大阪杯","桜花賞","皐月賞","天皇賞（春）","NHKマイルカップ","ヴィクトリアマイル","オークス","日本ダービー","安田記念","宝塚記念","スプリンターズステークス","秋華賞","菊花賞","天皇賞（秋）","エリザベス女王杯","マイルチャンピオンシップ","ジャパンカップ","チャンピオンズカップ","有馬記念"];
const G1_10Y_NO_2YO = [];
for (let y=2016; y<=2025; y++) {
  for (const name of G1_BASE_NAMES_NO_2YO) {
    G1_10Y_NO_2YO.push({ race:{ year:String(y), date:String(y), place:"", raceNo:"", raceName:name, grade:"G1", ageGroup:"3歳以上/古馬/3歳限定", note:"2歳G1除外済み" }, horses:[], result:{first:null,second:null,third:null}, payout:{umaren:null,sanrenpuku:null} });
  }
}
const GRADED_5Y_NO_2YO = [
  { race:{ year:"2026", date:"2026", place:"", raceNo:"", raceName:"2026実施済み重賞DBはここへ追記", grade:"G1/G2/G3", ageGroup:"3歳以上/古馬/3歳限定", note:"2歳戦はageGroupで除外" }, horses:[], result:{first:null,second:null,third:null}, payout:{umaren:null,sanrenpuku:null} }
];
function is2yoRace(r){
  const race = r.race || r;
  const name = race.raceName || "";
  const age = race.ageGroup || race.age || "";
  return age.includes("2歳") || TWO_YEAR_OLD_KEYWORDS.some(k => name.includes(k));
}
function no2yo(list){ return list.filter(r => !is2yoRace(r)); }
function json(data, status=200){ return new Response(JSON.stringify(data), { status, headers:{ "content-type":"application/json; charset=utf-8", "access-control-allow-origin":"*", "access-control-allow-methods":"GET,POST,OPTIONS", "access-control-allow-headers":"content-type" }}); }
export default {
  async fetch(request){
    if (request.method === "OPTIONS") return json({ok:true});
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/" || path === "/api/health") return json({ok:true, name:"rev-history-no2yo-worker", time:new Date().toISOString()});
    if (path === "/api/history/g1-10y-no2yo") return json({ok:true, count:no2yo(G1_10Y_NO_2YO).length, races:no2yo(G1_10Y_NO_2YO)});
    if (path === "/api/history/graded-5y-no2yo") return json({ok:true, count:no2yo(GRADED_5Y_NO_2YO).length, races:no2yo(GRADED_5Y_NO_2YO)});
    if (path === "/api/history/all-no2yo") { const races = no2yo([...G1_10Y_NO_2YO, ...GRADED_5Y_NO_2YO]); return json({ok:true, count:races.length, races}); }
    if (path === "/api/history/import-json" && request.method === "POST") {
      const body = await request.json().catch(()=>null);
      const races = Array.isArray(body?.races) ? no2yo(body.races) : [];
      return json({ok:true, imported:races.length, excluded2yo:(body?.races?.length || 0)-races.length, races});
    }
    return json({ok:false, error:"not found", paths:["/api/health","/api/history/g1-10y-no2yo","/api/history/graded-5y-no2yo","/api/history/all-no2yo"]}, 404);
  }
};
