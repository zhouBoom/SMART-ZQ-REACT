const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { createServer } = require('http');
const { Server } = require('socket.io');
const path = require('path');

const authRoutes = require('./routes/auth');
const conversationRoutes = require('./routes/conversation');
const messageRoutes = require('./routes/message');
const uploadRoutes = require('./routes/upload');
const dataStorage = require('./utils/dataStorage');
require('./utils/initUploads');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5174;

const initializeServer = async () => {
  try {
    await dataStorage.initialize();
    console.log('数据存储初始化成功');
  } catch (error) {
    console.error('数据存储初始化失败:', error);
    process.exit(1);
  }
};

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/zhuque/api/common', authRoutes);
app.use('/zhuque/api/conversation', conversationRoutes);
app.use('/zhuque/api/message', messageRoutes);
app.use('/zhuque/api/upload', uploadRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);
  
  socket.on('join_conversation', (conversationId) => {
    socket.join(`conversation_${conversationId}`);
    console.log(`用户 ${socket.id} 加入会话 ${conversationId}`);
  });
  
  socket.on('leave_conversation', (conversationId) => {
    socket.leave(`conversation_${conversationId}`);
    console.log(`用户 ${socket.id} 离开会话 ${conversationId}`);
  });
  
  socket.on('typing', (data) => {
    socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
      userId: data.userId,
      isTyping: data.isTyping
    });
  });
  
  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
    connectedUsers.delete(socket.id);
  });
});

app.set('io', io);

initializeServer().then(() => {
  server.listen(PORT, () => {
    console.log(`服务器运行在端口 ${PORT}`);
    console.log(`健康检查: http://localhost:${PORT}/health`);
  });
}).catch(error => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});

module.exports = { app, io };