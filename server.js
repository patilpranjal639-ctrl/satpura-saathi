const http=require('http'),fs=require('fs'),path=require('path');
const pub=path.join(__dirname,'public'),port=process.env.PORT||3000;
const scenarios={
 normal:{readings:{rainfall:12,water:0.8,tilt:1.2,temp:31,wind:18,smoke:12},alert:null},
 flood:{readings:{rainfall:78,water:2.7,tilt:1.4,temp:29,wind:22,smoke:10},alert:{disaster:'Flood',level:'HIGH',location:'Demo Village, Nandurbar',instruction:'Move away from rivers and low-lying areas. Follow local authority instructions and go to an approved shelter if evacuation is directed.',shelter:'Demo Community Shelter (sample)',route:'Use only a route confirmed safe by local authorities. Never cross flowing water.'}},
 landslide:{readings:{rainfall:91,water:0.7,tilt:8.4,temp:25,wind:16,smoke:8},alert:{disaster:'Landslide',level:'HIGH',location:'Demo Hill Area',instruction:'Move away from steep slopes, cracks and falling debris. Follow local authority instructions.',shelter:'Demo School Shelter (sample)',route:'Avoid paths below unstable slopes; use an authority-confirmed route.'}},
 rain:{readings:{rainfall:105,water:1.1,tilt:1.5,temp:26,wind:24,smoke:9},alert:{disaster:'Heavy Rainfall',level:'WARNING',location:'Demo Village',instruction:'Avoid streams, flooded roads and landslide-prone slopes. Stay in a safe building and monitor official updates.',shelter:'Nearest approved shelter (sample)',route:'Avoid low-lying routes and follow local authority guidance.'}},
 cyclone:{readings:{rainfall:45,water:1,tilt:1.1,temp:27,wind:92,smoke:10},alert:{disaster:'Cyclone',level:'HIGH',location:'Demo Region',instruction:'Stay inside a strong safe building or evacuate when instructed by authorities. Keep away from windows.',shelter:'Designated cyclone shelter (sample)',route:'Use only the evacuation route announced by local authorities.'}},
 heatwave:{readings:{rainfall:0,water:0.5,tilt:1,temp:44,wind:9,smoke:8},alert:{disaster:'Heatwave',level:'WARNING',location:'Demo Village',instruction:'Stay in a cool or shaded place, drink water regularly and avoid strenuous outdoor activity during peak heat.',shelter:'Cool indoor public building (sample)',route:'Avoid unnecessary travel in direct sunlight.'}},
 fire:{readings:{rainfall:0,water:0.5,tilt:1,temp:39,wind:31,smoke:86},alert:{disaster:'Forest Fire',level:'HIGH',location:'Demo Forest Edge',instruction:'Move away from smoke and fire. Do not approach the fire. Follow Forest Department and emergency-service instructions.',shelter:'Designated safe area (sample)',route:'Move away from fire and smoke; follow an authority-confirmed route.'}}
};
const links={ethernet:true,mobile:true,satellite:false,radio:false};
const names={ethernet:'Ethernet / Fiber',mobile:'4G / 5G SIM',satellite:'Satellite link',radio:'Authorized radio'};
function chooseNetwork(){for(const k of ['ethernet','mobile','satellite','radio'])if(links[k])return names[k];return 'Offline local monitoring'}
let s={scanning:true,network:chooseNetwork(),links:{...links},battery:92,readings:scenarios.normal.readings,alert:null,logs:[]};
function log(type,message){s.logs.unshift({time:new Date().toISOString(),type,message});s.logs=s.logs.slice(0,30)}
log('SYSTEM','Demo initialized. Continuous scanning started.');log('NETWORK','Automatic failover enabled. Current link: '+s.network);
function json(res,obj,status=200){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
function body(req){return new Promise((ok,bad)=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{ok(JSON.parse(d||'{}'))}catch(e){bad(e)}})})}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(req.method==='GET'&&u.pathname==='/api/status')return json(res,s);
 if(req.method==='POST')try{
  const b=await body(req);
  if(u.pathname==='/api/scenario'){const x=scenarios[b.scenario];if(!x)return json(res,{error:'Unknown scenario'},400);s.readings=x.readings;s.alert=x.alert?{...x.alert,id:'DEMO-'+b.scenario.toUpperCase(),source:'SIMULATED SENSOR SCENARIO',timestamp:new Date().toISOString()}:null;log('DEMO',b.scenario+' scenario selected');return json(res,s)}
  if(u.pathname==='/api/links'){
   const before=s.network;for(const k of Object.keys(links))if(typeof b.links?.[k]==='boolean')links[k]=b.links[k];
   s.links={...links};s.network=chooseNetwork();
   if(before!==s.network)log('NETWORK','Automatic failover: '+before+' → '+s.network);
   else log('NETWORK','Link availability updated; selected link: '+s.network);
   return json(res,s);
  }
  if(u.pathname==='/api/clear'){s.alert=null;log('SYSTEM','Demo alert cleared; continuous scanning continues');return json(res,s)}
 }catch(e){return json(res,{error:'Invalid request'},400)}
 let p=path.normalize(path.join(pub,u.pathname==='/'?'index.html':u.pathname));
 if(!p.startsWith(pub))return res.end('Forbidden');
 fs.readFile(p,(e,data)=>{if(e){res.writeHead(404);return res.end('Not found')}const ext=path.extname(p);res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mp3':'audio/mpeg'}[ext]||'application/octet-stream')});res.end(data)});
}).listen(port,()=>console.log('SATPURA SAATHI running at http://localhost:'+port+' | DEMO DATA ONLY'));
