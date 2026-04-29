function cors(){return {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};}
function json(data, status=200){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json;charset=utf-8',...cors()}})}
function combo2(a,b){return [String(a),String(b)].sort((x,y)=>Number(x)-Number(y)).join('-')}
function combo3(a,b,c){return [String(a),String(b),String(c)].sort((x,y)=>Number(x)-Number(y)).join('-')}
function analyze(races, stake=100, defaultUmaren=3, defaultSanren=5){
  let buy=0, ret=0, umarenHit=0, sanrenHit=0, target=0;
  for(const r of races){
    const res=r.result||{}, pay=r.payout||{}, pred=r.prediction||{};
    if(!res.first||!res.second||!res.third) continue;
    target++;
    const u=Array.isArray(pred.umaren)?pred.umaren:[]; const s=Array.isArray(pred.sanrenpuku)?pred.sanrenpuku:[];
    buy += stake*((u.length||defaultUmaren)+(s.length||defaultSanren));
    if(u.includes(combo2(res.first,res.second))){ret+=Number(pay.umaren||0);umarenHit++}
    if(s.includes(combo3(res.first,res.second,res.third))){ret+=Number(pay.sanrenpuku||0);sanrenHit++}
  }
  return {ok:true,target,buy,return:ret,roi:buy?Math.round(ret/buy*1000)/10:0,umarenHit,sanrenHit};
}
export default {
  async fetch(request){
    if(request.method==='OPTIONS') return new Response(null,{headers:cors()});
    const url=new URL(request.url);
    if(url.pathname==='/'||url.pathname==='/api/health') return json({ok:true,name:'rev-result-roi-worker'});
    if(url.pathname==='/api/result/import' && request.method==='POST'){
      const body=await request.json().catch(()=>null);
      if(!body) return json({ok:false,error:'JSON body required'},400);
      const races=Array.isArray(body)?body:(body.races||body.items||[body]);
      return json({ok:true,count:races.length,races});
    }
    if(url.pathname==='/api/roi/analyze' && request.method==='POST'){
      const body=await request.json().catch(()=>null);
      const races=Array.isArray(body)?body:(body?.races||[]);
      return json(analyze(races, Number(url.searchParams.get('stake')||100)));
    }
    return json({ok:false,error:'not found',paths:['/api/health','/api/result/import','/api/roi/analyze']},404)
  }
}
