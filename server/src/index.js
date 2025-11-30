import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import conversationRoutes from './routes/conversation.js';
import messageRoutes from './routes/message.js';
import authRoutes from './routes/auth.js';
import uploadRoutes from './routes/upload.js';
import { wsManager } from './websocket/wsManager.js';
import { messageSimulator } from './utils/messageSimulator.js';
import { initializeMockData } from './utils/mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

// 初始化 WebSocket 管理器
wsManager.initialize(server);

// 初始化 mock 数据
await initializeMockData();

// 中间件
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5176', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 静态文件服务
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// 路由
app.use('/zhuque/api', authRoutes);
app.use('/zhuque/api', conversationRoutes);
app.use('/zhuque/api', messageRoutes);
app.use('/zhuque/api', uploadRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    data: null
  });
});

// 404 处理
app.use('*', (req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在',
    data: null
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  
  // 启动心跳检测
  wsManager.startHeartbeat();
  
  // 启动消息模拟器（开发环境）
  if (process.env.NODE_ENV !== 'production') {
    messageSimulator.start();
    console.log('消息模拟器已启动，将自动推送模拟消息');
  }
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('收到 SIGTERM 信号，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

export { wsManager };