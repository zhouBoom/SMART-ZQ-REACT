// WebSocket管理器
const WebSocket = require('ws');
const mockData = require('../mock/mockData');

class WSManager {
  constructor() {
    this.clients = new Map(); // 存储客户端连接
    this.messageHandlers = new Map();
    this.setupHandlers();
  }

  // 设置消息处理器
  setupHandlers() {
    // 发送消息处理
    this.messageHandlers.set('send_msg', this.handleSendMessage.bind(this));
    
    // 心跳处理
    this.messageHandlers.set('ping', this.handlePing.bind(this));
    
    // 登录处理
    this.messageHandlers.set('login', this.handleLogin.bind(this));
  }

  // 初始化WebSocket服务器
  initialize(server) {
    this.wss = new WebSocket.Server({ server });
    
    this.wss.on('connection', (ws, req) => {
      const urlParams = new URLSearchParams(req.url.split('?')[1]);
      const corpId = urlParams.get('corp_id');
      const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // 存储客户端信息
      ws.clientId = clientId;
      ws.corpId = corpId;
      this.clients.set(clientId, ws);
      
      console.log(`客户端 ${clientId} 已连接，corpId: ${corpId}`);
      
      // 发送登录成功消息
      this.sendMessage(ws, 'login', { success: true, message: '登录成功' });
      
      // 监听消息
      ws.on('message', (message) => {
        this.handleMessage(ws, message);
      });
      
      // 监听关闭
      ws.on('close', () => {
        this.clients.delete(clientId);
        console.log(`客户端 ${clientId} 已断开连接`);
      });
      
      // 监听错误
      ws.on('error', (error) => {
        console.error(`客户端 ${clientId} 错误:`, error);
      });
    });
  }

  // 处理接收到的消息
  async handleMessage(ws, message) {
    try {
      const data = JSON.parse(message);
      const { action, content } = data;
      
      console.log(`收到消息:`, data);
      
      if (this.messageHandlers.has(action)) {
        await this.messageHandlers.get(action)(ws, content);
      } else {
        console.warn(`未知的消息类型: ${action}`);
      }
    } catch (error) {
      console.error('处理消息失败:', error);
    }
  }

  // 处理发送消息
  async handleSendMessage(ws, content) {
    try {
      // 创建新消息
      const newMessage = {
        conv_id: content.conv_id,
        sender: content.sender,
        receiver: content.receiver,
        content: content.content.text?.content || content.content,
        type: 'TEXT',
        timestamp: Date.now(),
        isSelf: true
      };
      
      // 保存消息到mock数据
      const savedMessage = mockData.addMessage(newMessage);
      
      // 发送确认消息给发送者
      this.sendMessage(ws, 'ack_msg', {
        tmp_id: content.tmp_id,
        msgid: savedMessage.msgid
      });
      
      // 广播消息给相关客户端
      this.broadcastMessage('recv_msg', {
        ...savedMessage,
        conv_id: content.conv_id
      });
      
      // 模拟对方回复（可选）
      setTimeout(() => {
        this.simulateReply(content.conv_id, ws);
      }, 1000);
      
    } catch (error) {
      console.error('发送消息失败:', error);
    }
  }

  // 模拟对方回复
  simulateReply(convId, excludeWs) {
    const conversations = mockData.getConversations();
    const conversation = conversations.find(c => c.id === convId);
    
    if (conversation) {
      const replies = [
        '好的，明白了',
        '谢谢您的回复',
        '还有其他问题吗？',
        '我会考虑一下',
        '好的，我知道了'
      ];
      
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      
      const replyMessage = {
        conv_id: convId,
        sender: conversation.wx_userid,
        receiver: conversation.staff_workcode,
        content: randomReply,
        type: 'TEXT',
        timestamp: Date.now(),
        isSelf: false
      };
      
      const savedMessage = mockData.addMessage(replyMessage);
      
      // 广播回复消息
      this.broadcastMessage('recv_msg', {
        ...savedMessage,
        conv_id: convId
      }, excludeWs);
    }
  }

  // 处理心跳
  handlePing(ws, content) {
    this.sendMessage(ws, 'pong', { timestamp: Date.now() });
  }

  // 处理登录
  handleLogin(ws, content) {
    this.sendMessage(ws, 'login', { success: true, message: '登录成功' });
  }

  // 发送消息给指定客户端
  sendMessage(ws, action, content) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        action,
        content
      }));
    }
  }

  // 广播消息
  broadcastMessage(action, content, excludeWs = null) {
    const message = JSON.stringify({
      action,
      content
    });
    
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN && client !== excludeWs) {
        client.send(message);
      }
    });
  }
}

// 导出单例
module.exports = new WSManager();