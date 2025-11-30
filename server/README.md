# SMART-ZQ 后端服务器

基于 Node.js + Express 的客服聊天系统后端服务，提供完整的 REST API 和 WebSocket 实时通信功能。

## 🚀 功能特性

- ✅ **用户认证**: 登录接口，返回固定 token
- ✅ **会话管理**: 会话列表、创建、获取详情
- ✅ **消息系统**: 消息列表、发送、撤回、状态更新
- ✅ **文件上传**: 支持单文件和多文件上传，模拟 OSS 存储
- ✅ **WebSocket**: 实时消息推送、心跳检测、会话管理
- ✅ **Mock 数据**: JSON 文件存储，无需数据库
- ✅ **跨域支持**: CORS 配置，支持前端开发

## 📁 项目结构

```
server/
├── package.json              # 项目依赖配置
├── src/
│   ├── index.js              # 主服务器文件
│   ├── routes/               # API 路由
│   │   ├── auth.js          # 认证相关接口
│   │   ├── conversation.js  # 会话管理接口
│   │   ├── message.js     # 消息相关接口
│   │   └── upload.js      # 文件上传接口
│   ├── utils/
│   │   └── mockData.js     # Mock 数据管理
│   ├── websocket/
│   │   ├── websocketManager.js  # WebSocket 管理器
│   │   └── wsManager.js        # WebSocket 实例
│   └── uploads/             # 上传文件存储目录
├── test-api.sh              # API 测试脚本
└── websocket-test.html      # WebSocket 测试页面
```

## 🛠️ 安装和运行

### 1. 安装依赖
```bash
cd server
npm install
```

### 2. 启动服务器
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

### 3. 验证服务
```bash
# 运行 API 测试
./test-api.sh

# 打开 WebSocket 测试页面
open websocket-test.html
```

## 📡 API 接口文档

### 认证接口

#### 获取登录信息
```http
GET /zhuque/api/common/login/info
```

#### 获取登录状态
```http
GET /zhuque/api/common/login/status
```

#### 用户登录
```http
POST /zhuque/api/common/login
Content-Type: application/json

{
  "username": "admin",
  "password": "123456"
}
```

### 会话管理

#### 获取会话列表
```http
POST /zhuque/api/conversation/list
Content-Type: application/json

{
  "page": 1,
  "page_size": 10
}
```

#### 创建新会话
```http
POST /zhuque/api/conversation/create
Content-Type: application/json

{
  "wx_userid": "user_001",
  "wx_corp_id": "corp_001",
  "nickname": "用户昵称",
  "avatar": "https://example.com/avatar.jpg"
}
```

#### 获取会话详情
```http
GET /zhuque/api/conversation/:id
```

#### 设置当前会话
```http
POST /zhuque/api/conversation/current/set
Content-Type: application/json

{
  "conv_id": 1
}
```

### 消息管理

#### 获取会话消息
```http
GET /zhuque/api/conversation/:convId/messages?page=1&page_size=20
```

#### 发送消息
```http
POST /zhuque/api/message/send
Content-Type: application/json

{
  "conv_id": 1,
  "content": "消息内容",
  "msg_type": "TEXT",
  "local_id": "local_123456"
}
```

#### 发送媒体消息
```http
POST /zhuque/api/message/send/media
Content-Type: application/json

{
  "conv_id": 1,
  "media_url": "https://example.com/image.jpg",
  "media_name": "图片.jpg",
  "msg_type": "IMAGE",
  "local_id": "local_789"
}
```

#### 撤回消息
```http
POST /zhuque/api/message/revoke
Content-Type: application/json

{
  "msgid": "message_id_here"
}
```

### 文件上传

#### 单文件上传
```http
POST /zhuque/api/upload/single
Content-Type: multipart/form-data

file: [二进制文件数据]
```

#### 多文件上传
```http
POST /zhuque/api/upload/multiple
Content-Type: multipart/form-data

files: [多个文件]
```

#### 获取上传配置
```http
GET /zhuque/api/upload/config
```

#### 获取上传历史
```http
GET /zhuque/api/upload/history?page=1&page_size=20&file_type=IMAGE
```

#### 删除上传文件
```http
DELETE /zhuque/api/upload/:id
```

## 🔌 WebSocket 协议

### 连接地址
```
ws://localhost:3001/ws
```

### 消息格式
```json
{
  "type": "message_type",
  "data": {
    // 消息数据
  }
}
```

### 消息类型

#### 加入会话
```json
{
  "type": "join_conversation",
  "data": {
    "conversationId": "1",
    "userId": "user_001"
  }
}
```

#### 发送消息
```json
{
  "type": "send_message",
  "data": {
    "conversationId": "1",
    "message": {
      "content": "消息内容",
      "timestamp": 1640995200000
    }
  }
}
```

#### 心跳检测
```json
{
  "type": "ping",
  "data": {
    "timestamp": 1640995200000
  }
}
```

### 服务器推送消息

#### 新消息推送
```json
{
  "type": "new_message",
  "data": {
    "conversationId": "1",
    "message": { /* 消息数据 */ },
    "sender": {
      "userId": "user_001",
      "clientId": "client_123"
    },
    "timestamp": 1640995200000
  }
}
```

#### 消息状态更新
```json
{
  "type": "message_status_update",
  "data": {
    "conversationId": "1",
    "messageId": "msg_123",
    "status": "sent",
    "timestamp": 1640995200000
  }
}
```

#### 用户加入/离开
```json
{
  "type": "user_joined", // 或 "user_left"
  "data": {
    "conversationId": "1",
    "userId": "user_001",
    "message": "用户加入会话"
  }
}
```

## 🧪 测试工具

### API 测试
运行测试脚本验证所有接口：
```bash
./test-api.sh
```

### WebSocket 测试
打开浏览器访问 `websocket-test.html` 文件，可以测试：
- WebSocket 连接/断开
- 加入/离开会话
- 发送消息
- 心跳检测
- 实时消息接收

## 📊 监控和调试

### 健康检查
```http
GET /health
```

返回服务器运行状态和时间戳。

### 日志输出
服务器会输出详细的运行日志，包括：
- API 请求和响应
- WebSocket 连接和消息
- 错误信息和调试信息

### 文件上传
上传的文件会保存在 `server/uploads/` 目录下，同时生成模拟的 OSS URL。

## 🔧 配置说明

### 环境变量
- `PORT`: 服务器端口（默认 3001）
- `NODE_ENV`: 运行环境（development/production）

### CORS 配置
默认允许以下源访问：
- `http://localhost:5173` (Vite 开发服务器)
- `http://localhost:3000` (其他开发服务器)

### 文件上传限制
- 最大文件大小：10MB
- 允许的文件类型：图片、视频、音频、PDF、Word、文本文件
- 批量上传最大文件数：10 个

## 📝 注意事项

1. **Mock 数据**: 所有数据都存储在 JSON 文件中，重启服务器会重置数据
2. **文件存储**: 上传的文件保存在本地，模拟 OSS URL
3. **WebSocket**: 支持多客户端连接，实时消息推送
4. **跨域**: 已配置 CORS，支持前端开发环境
5. **错误处理**: 统一的错误响应格式

## 🐛 常见问题

### 端口被占用
修改 `package.json` 中的端口配置，或设置环境变量：
```bash
PORT=3002 npm start
```

### WebSocket 连接失败
检查防火墙设置，确保端口 3001 开放。

### 文件上传失败
- 检查文件大小是否超过 10MB 限制
- 确认文件类型在允许列表中
- 检查 `uploads/` 目录权限

## 📞 技术支持

如有问题，请检查服务器日志输出，或查看浏览器控制台的网络请求信息。