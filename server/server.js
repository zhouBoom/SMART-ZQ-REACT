const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const bodyParser = require('body-parser');
const authRouter = require('./router/auth');
const conversationRouter = require('./router/conversation');
const messageRouter = require('./router/message');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// 中间件配置
app.use(cors());
app.use(bodyParser.json());

// 路由配置
app.use('/zhuque/api/auth', authRouter);
app.use('/zhuque/api/conversation', conversationRouter);
app.use('/zhuque/api/message', messageRouter);

// WebSocket连接管理
wss.on('connection', (ws) => {
  console.log('WebSocket client connected');

  ws.on('message', (message) => {
    console.log('Received message:', message.toString());
  });

  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });
});

// 启动服务器
const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { app };