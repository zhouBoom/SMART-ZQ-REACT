# SMART-ZQ-REACT 后端服务

这是一个为 SMART-ZQ-REACT 前端项目提供支持的 Node.js + Express 后端服务，支持多会话聊天、消息管理、文件上传等功能。

## 功能特性

- ✅ 用户认证（固定token，无需真实登录）
- ✅ 多会话聊天支持
- ✅ 消息管理（发送、获取消息列表）
- ✅ WebSocket 实时通信
- ✅ OSS 文件上传接口模拟
- ✅ Mock 数据存储（JSON文件）
- ✅ 模块化代码结构
- ✅ 支持异步操作

## API 接口

### 认证相关
- `GET /zhuque/api/common/login/info` - 获取用户信息
- `GET /zhuque/api/common/login/status` - 检查登录状态
- `POST /zhuque/api/common/login` - 用户登录

### 会话管理
- `POST /zhuque/api/conversation/list` - 获取会话列表
- `POST /zhuque/api/conversation/current/set` - 设置当前会话
- `POST /zhuque/api/conversation/create` - 创建新会话
- `GET /zhuque/api/conversation/:id` - 获取会话详情

### 消息管理
- `GET /zhuque/api/message/list/:conversationId` - 获取消息列表
- `POST /zhuque/api/message/send` - 发送消息
- `POST /zhuque/api/message/read` - 标记消息已读
- `DELETE /zhuque/api/message/:messageId` - 删除消息

### 文件上传
- `POST /zhuque/api/upload/image` - 上传图片
- `POST /zhuque/api/upload/file` - 上传文件
- `POST /zhuque/api/upload/oss` - 获取OSS上传凭证

## 默认用户

- 用户名：`ADMIN001`
- Token：`fixed_token_123456789`

## 快速开始

1. 安装依赖：
```bash
cd server
npm install
```

2. 启动服务：
```bash
npm start
```

3. 服务运行在：`http://localhost:5174`

## WebSocket 事件

- `join_conversation` - 加入会话房间
- `leave_conversation` - 离开会话房间
- `typing` - 用户输入状态
- `new_message` - 新消息通知

## 数据存储

所有数据存储在 `server/data/` 目录下的 JSON 文件中：
- `users.json` - 用户数据
- `conversations.json` - 会话数据
- `messages.json` - 消息数据

## 前端配置

确保前端项目的 `.env.development` 文件中的 `VITE_UDC_URL` 设置为：
```
VITE_UDC_URL = "http://localhost:5174"
```