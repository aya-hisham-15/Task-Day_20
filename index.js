const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require("socket.io");
require('dotenv').config({path : path.join(__dirname, ".env")});

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, './index.html'));
});

// Private Chat 
const users = {}; // { username: socket.id }

io.on('connection', (socket) => {
  console.log("User connected:", socket.id);

  socket.on('register', (username) => {
    users[username] = socket.id;
    console.log(`${username} registered with id ${socket.id}`);
  });

 
  socket.on('private message', ({ to, message }) => {
    const targetId = users[to];
    if (targetId) {
      io.to(targetId).emit('private message', {
        from: socket.id, 
        message
      });
    }
  });

  socket.on('disconnect', () => {
    for (let user in users) {
      if (users[user] === socket.id) {
        delete users[user];
      }
    }
    console.log("User disconnected:", socket.id);
  });

  // (Rooms)
  /*
  socket.on('joinRoom', (roomName) => {
    socket.join(roomName);
    console.log(`User ${socket.id} joined room: ${roomName}`);
    io.to(roomName).emit('chat message', `User ${socket.id} joined ${roomName}`);
  });

  socket.on('chat message', ({ roomName, message }) => {
    io.to(roomName).emit('chat message', message);
  });

  socket.on('leaveRoom', (roomName) => {
    socket.leave(roomName);
    console.log(`User ${socket.id} left room: ${roomName}`);
    io.to(roomName).emit('chat message', `User ${socket.id} left ${roomName}`);
  });
  */
});

httpServer.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}.........`);
});
