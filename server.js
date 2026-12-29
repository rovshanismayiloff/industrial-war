const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_, res) => res.json({ ok: true, game: "Industrial War v0.4" }));

const rooms = new Map();
function roomFor(code) {
  if (!rooms.has(code)) rooms.set(code, { players: {} });
  return rooms.get(code);
}
io.on("connection", socket => {
  socket.on("join", ({ code, name }) => {
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,6);
    if (!code) return;
    const room = roomFor(code);
    if (Object.keys(room.players).length >= 8 && !room.players[socket.id]) {
      socket.emit("roomError", "Otaq doludur (maksimum 8 oyunçu)."); return;
    }
    socket.join(code);
    socket.data.room = code;
    room.players[socket.id] = {
      id: socket.id, name: String(name || "Oyunçu").slice(0,18),
      x: Math.random()*8-4, z: Math.random()*8-4, rot: 0, color: Math.floor(Math.random()*0xffffff)
    };
    io.to(code).emit("players", Object.values(room.players));
    socket.emit("joined", { code, id: socket.id });
  });
  socket.on("move", p => {
    const code = socket.data.room, room = rooms.get(code);
    if (!room || !room.players[socket.id]) return;
    const player = room.players[socket.id];
    player.x = Math.max(-115, Math.min(115, Number(p.x) || 0));
    player.z = Math.max(-115, Math.min(115, Number(p.z) || 0));
    player.rot = Number(p.rot) || 0;
    socket.to(code).emit("playerMoved", player);
  });
  socket.on("disconnect", () => {
    const code = socket.data.room, room = rooms.get(code);
    if (room) {
      delete room.players[socket.id];
      io.to(code).emit("players", Object.values(room.players));
      if (!Object.keys(room.players).length) rooms.delete(code);
    }
  });
});
const port = process.env.PORT || 3000;
server.listen(port, "0.0.0.0", () => console.log(`Industrial War v0.4 listening on ${port}`));
