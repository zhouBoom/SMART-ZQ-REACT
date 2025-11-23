// 主应用入口
const express = require('express');
const http = require('http');
const cors = require('cors');
const bodyParser = require('body-parser');
const apiRoutes = require('./api/routes');
const wsManager = require('./ws/wsManager');

const app = express();
const server = http.createServer(app);

// 中间件配置
app.use(cors({ origin: '*' }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '服务运行正常' });
});

// API路由
app.use('/qingniao', apiRoutes);

// 初始化WebSocket服务
wsManager.initialize(server);

// 启动服务器
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`WebSocket服务已启动`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  console.log(`API基础路径: http://localhost:${PORT}/qingniao`);
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误'
  });
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});