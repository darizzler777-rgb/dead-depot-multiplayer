const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true }, transports: ['websocket','polling'], pingInterval: 25000, pingTimeout: 20000, maxHttpBufferSize: 1e5 });
const rooms = new Map();
const MAX_PLAYERS = 4;
const cleanName = v => String(v || 'Survivor').replace(/[^\w -]/g,'').trim().slice(0,18) || 'Survivor';
const cleanCode = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
function makeCode(){let c;do{c=Math.random().toString(36).slice(2,8).toUpperCase()}while(rooms.has(c));return c}
function leave(socket){const code=socket.data.room;if(!code)return;const room=rooms.get(code);socket.leave(code);socket.data.room=null;if(!room)return;room.players.delete(socket.id);socket.to(code).emit('player-left',{id:socket.id});io.to(code).emit('room-count',{count:room.players.size});if(!room.players.size)rooms.delete(code)}
function join(socket,code,name){const room=rooms.get(code);if(!room)return socket.emit('room-error',{message:'Room not found. Check the code.'});if(room.players.size>=MAX_PLAYERS)return socket.emit('room-error',{message:'Room is full (4 players maximum).'});leave(socket);const p={id:socket.id,name,x:2,y:0,z:14,yaw:0};room.players.set(socket.id,p);socket.data.room=code;socket.join(code);socket.emit('room-joined',{code,players:[...room.players.values()]});socket.to(code).emit('player-joined',p);io.to(code).emit('room-count',{count:room.players.size})}
io.on('connection',socket=>{
 socket.on('create-room',d=>{leave(socket);const code=makeCode();rooms.set(code,{players:new Map()});join(socket,code,cleanName(d&&d.name))});
 socket.on('join-room',d=>{const code=cleanCode(d&&d.code);if(!code)return socket.emit('room-error',{message:'Enter a room code.'});join(socket,code,cleanName(d&&d.name))});
 socket.on('player-move',d=>{const code=socket.data.room,room=rooms.get(code);if(!room||!d)return;const n=v=>Number.isFinite(Number(v))?Math.max(-500,Math.min(500,Number(v))):0;const p=room.players.get(socket.id);if(!p)return;p.x=n(d.x);p.y=n(d.y);p.z=n(d.z);p.yaw=n(d.yaw);p.name=cleanName(d.name);socket.to(code).volatile.emit('player-moved',p)});
 socket.on('leave-room',()=>leave(socket));socket.on('disconnect',()=>leave(socket));
});
app.get('/health',(req,res)=>res.json({ok:true,rooms:rooms.size}));
app.use(express.static(path.join(__dirname,'public'),{etag:true,maxAge:'1h'}));
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
const port=process.env.PORT||10000;server.listen(port,'0.0.0.0',()=>console.log('Dead Depot multiplayer listening on '+port));
