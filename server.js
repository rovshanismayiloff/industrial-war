const express=require("express");
const http=require("http");
const {Server}=require("socket.io");
const app=express(),server=http.createServer(app);
const io=new Server(server,{cors:{origin:"*"}});
app.use(express.static("public"));
const rooms=new Map();
const clean=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function roomState(r){return {players:[...r.players.values()],bots:[...r.bots.values()],score:r.score,mission:r.mission};}
function leave(s){
 const code=s.data.room;if(!code)return;
 const r=rooms.get(code);
 if(r){r.players.delete(s.id);s.to(code).emit("player-left",s.id);
  if(!r.players.size){clearInterval(r.timer);rooms.delete(code)}}
 s.leave(code);s.data.room=null;
}
function makeBots(){
 const bots=new Map();
 for(let i=0;i<4;i++)bots.set("bot"+i,{id:"bot"+i,name:"Patrul",x:Math.cos(i*Math.PI/2)*95,z:Math.sin(i*Math.PI/2)*95,rot:0,color:0xe3a24b,tagged:false});
 return bots;
}
io.on("connection",s=>{
 s.on("create-room",({name}={},cb=()=>{})=>{
  leave(s);let code;do{code=Math.random().toString(36).slice(2,8).toUpperCase()}while(rooms.has(code));
  const r={players:new Map(),bots:makeBots(),score:0,mission:{title:"Enerji nüvələrini topla",goal:5,progress:0},crates:[]};
  for(let i=0;i<12;i++)r.crates.push({id:"c"+i,x:Math.round((Math.random()-.5)*360),z:Math.round((Math.random()-.5)*360),taken:false});
  rooms.set(code,r);enter(s,code,name,cb);
  r.timer=setInterval(()=>tick(code),100);
 });
 s.on("join-room",({code,name}={},cb=()=>{})=>{
  code=clean(code);const r=rooms.get(code);
  if(!r)return cb({ok:false,error:"Otaq kodu tapılmadı."});
  if(r.players.size>=8)return cb({ok:false,error:"Otaq doludur (8/8)."});
  leave(s);enter(s,code,name,cb);
 });
 function enter(s,code,name,cb){
  const r=rooms.get(code);const p={id:s.id,name:String(name||"Oyunçu").slice(0,18),x:(r.players.size%4)*5-8,z:Math.floor(r.players.size/4)*8-4,rot:0,color:[0x48b9ff,0x62d69b,0xffb45c,0xd58cff][r.players.size%4],vehicle:false,score:0};
  r.players.set(s.id,p);s.join(code);s.data.room=code;
  cb({ok:true,code,id:s.id,state:roomState(r),crates:r.crates});
  s.to(code).emit("player-joined",p);
 }
 s.on("state",d=>{
  const r=rooms.get(s.data.room);if(!r)return;const p=r.players.get(s.id);if(!p)return;
  p.x=clamp(Number(d.x)||0,-235,235);p.z=clamp(Number(d.z)||0,-235,235);p.rot=Number(d.rot)||0;p.vehicle=!!d.vehicle;
  s.to(s.data.room).emit("player-state",p);
 });
 s.on("collect",id=>{
  const r=rooms.get(s.data.room);if(!r)return;const c=r.crates.find(c=>c.id===id&&!c.taken),p=r.players.get(s.id);
  if(!c||!p||Math.hypot(c.x-p.x,c.z-p.z)>7)return;
  c.taken=true;p.score+=10;r.score+=10;r.mission.progress++;
  io.to(s.data.room).emit("crate-taken",{id,progress:r.mission.progress,score:r.score,player:s.id});
  if(r.mission.progress>=r.mission.goal){r.mission.title="Zona nəzarəti";r.mission.progress=0;r.mission.goal=1;io.to(s.data.room).emit("mission-update",r.mission)}
 });
 // Fictional non-lethal pulse-tag: scores a point, no injury depiction.
 s.on("tag",target=>{
  const r=rooms.get(s.data.room),p=r&&r.players.get(s.id),q=r&&r.players.get(target);
  if(!p||!q||p.id===q.id||Math.hypot(p.x-q.x,p.z-q.z)>24)return;
  p.score+=5;io.to(s.data.room).emit("tag-event",{from:p.name,to:q.name,score:p.score});
 });
 s.on("disconnect",()=>leave(s));
});
function tick(code){
 const r=rooms.get(code);if(!r)return;
 const players=[...r.players.values()];
 for(const b of r.bots.values()){
  if(!players.length)continue;
  let target=players.reduce((a,p)=>Math.hypot(p.x-b.x,p.z-b.z)<Math.hypot(a.x-b.x,a.z-b.z)?p:a,players[0]);
  const dx=target.x-b.x,dz=target.z-b.z,dist=Math.hypot(dx,dz)||1;
  if(dist>20){b.x+=dx/dist*.22;b.z+=dz/dist*.22}
  b.rot=Math.atan2(dx,dz);
 }
 io.to(code).volatile.emit("world-tick",{bots:[...r.bots.values()]});
}
const PORT=process.env.PORT||3000;server.listen(PORT,()=>console.log("Industrial War v0.3 on "+PORT));
