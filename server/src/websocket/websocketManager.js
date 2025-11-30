import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';

class WebSocketManager {
  constructor() {
    this.clients = new Map(); // 存储客户端连接
    this.userConnections = new Map(); // 存储用户会话映射
    this.messageHandlers = new Map(); // 消息处理器
    this.setupMessageHandlers();
  }

  // 设置消息处理器
  setupMessageHandlers() {
    // 消息发送处理器
    this.messageHandlers.set('send_message', this.handleSendMessage.bind(this));
    
    // 消息状态更新处理器
    this.messageHandlers.set('message_status_update', this.handleMessageStatusUpdate.bind(this));
    
    // 会话状态更新处理器
    this.messageHandlers.set('conversation_update', this.handleConversationUpdate.bind(this));
    
    // 心跳处理器
    this.messageHandlers.set('ping', this.handlePing.bind(this));
    
    // 加入会话处理器
    this.messageHandlers.set('join_conversation', this.handleJoinConversation.bind(this));
    
    // 离开会话处理器
    this.messageHandlers.set('leave_conversation', this.handleLeaveConversation.bind(this));
  }

  // 初始化 WebSocket 服务器
  initialize(server) {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws'
    });

    this.wss.on('connection', this.handleConnection.bind(this));
    console.log('WebSocket 服务器初始化完成');
  }

  // 处理新连接
  handleConnection(ws, request) {
    const clientId = uuidv4();
    const clientInfo = {
      id: clientId,
      ws: ws,
      userId: null,
      conversations: new Set(),
      lastPing: Date.now(),
      isAlive: true
    };

    this.clients.set(clientId, clientInfo);
    console.log(`客户端连接建立: ${clientId}`);

    // 发送欢迎消息
    this.sendToClient(ws, {
      type: 'welcome',
      data: {
        clientId: clientId,
        message: 'WebSocket 连接成功'
      }
    });

    // 设置消息处理
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        this.handleMessage(clientId, message);
      } catch (error) {
        console.error('解析消息失败:', error);
        this.sendError(ws, '消息格式错误');
      }
    });

    // 设置关闭处理
    ws.on('close', () => {
      console.log(`客户端连接关闭: ${clientId}`);
      this.handleDisconnection(clientId);
    });

    // 设置错误处理
    ws.on('error', (error) => {
      console.error(`客户端错误: ${clientId}`, error);
    });

    // 设置心跳检测
    ws.on('pong', () => {
      const client = this.clients.get(clientId);
      if (client) {
        client.isAlive = true;
        client.lastPing = Date.now();
      }
    });
  }

  // 处理消息
  handleMessage(clientId, message) {
    const client = this.clients.get(clientId);
    if (!client) {
      console.error('客户端不存在:', clientId);
      return;
    }

    const { type, data } = message;
    
    if (!type) {
      this.sendError(client.ws, '消息类型不能为空');
      return;
    }

    const handler = this.messageHandlers.get(type);
    if (handler) {
      try {
        handler(clientId, data);
      } catch (error) {
        console.error(`处理消息失败: ${type}`, error);
        this.sendError(client.ws, '处理消息失败');
      }
    } else {
      console.warn(`未知的消息类型: ${type}`);
      this.sendError(client.ws, `未知的消息类型: ${type}`);
    }
  }

  // 处理断开连接
  handleDisconnection(clientId) {
    const client = this.clients.get(clientId);
    if (!client) return;

    // 从用户会话映射中移除
    if (client.userId) {
      const userConnections = this.userConnections.get(client.userId);
      if (userConnections) {
        userConnections.delete(clientId);
        if (userConnections.size === 0) {
          this.userConnections.delete(client.userId);
        }
      }
    }

    // 从会话中移除
    client.conversations.forEach(convId => {
      this.broadcastToConversation(convId, {
        type: 'user_left',
        data: {
          conversationId: convId,
          userId: client.userId,
          message: '用户已离开会话'
        }
      });
    });

    this.clients.delete(clientId);
  }

  // 发送消息处理器
  handleSendMessage(clientId, data) {
    const client = this.clients.get(clientId);
    if (!client) return;

    const { conversationId, message } = data;
    if (!conversationId || !message) {
      this.sendError(client.ws, '会话ID和消息内容不能为空');
      return;
    }

    // 检查是否在该会话中
    if (!client.conversations.has(conversationId)) {
      this.sendError(client.ws, '您不在该会话中');
      return;
    }

    // 广播消息到会话
    this.broadcastToConversation(conversationId, {
      type: 'new_message',
      data: {
        conversationId: conversationId,
        message: message,
        sender: {
          userId: client.userId,
          clientId: clientId
        },
        timestamp: Date.now()
      }
    });
  }

  // 消息状态更新处理器
  handleMessageStatusUpdate(clientId, data) {
    const client = this.clients.get(clientId);
    if (!client) return;

    const { conversationId, messageId, status } = data;
    if (!conversationId || !messageId || !status) {
      this.sendError(client.ws, '参数不完整');
      return;
    }

    // 广播状态更新到会话
    this.broadcastToConversation(conversationId, {
      type: 'message_status_update',
      data: {
        conversationId: conversationId,
        messageId: messageId,
        status: status,
        timestamp: Date.now()
      }
    });
  }

  // 会话状态更新处理器
  handleConversationUpdate(clientId, data) {
    const client = this.clients.get(clientId);
    if (!client) return;

    const { conversationId, updateType, updateData } = data;
    if (!conversationId || !updateType) {
      this.sendError(client.ws, '参数不完整');
      return;
    }

    // 广播状态更新到会话
    this.broadcastToConversation(conversationId, {
      type: 'conversation_update',
      data: {
        conversationId: conversationId,
        updateType: updateType,
        updateData: updateData,
        timestamp: Date.now()
      }
    });
  }

  // 心跳处理器
  handlePing(clientId, data) {
    const client = this.clients.get(clientId);
    if (!client) return;

    client.lastPing = Date.now();
    client.isAlive = true;

    // 回复 pong
    this.sendToClient(client.ws, {
      type: 'pong',
      data: {
        timestamp: Date.now(),
        clientId: clientId
      }
    });
  }

  // 加入会话处理器
  handleJoinConversation(clientId, data) {
    const client = this.clients.get(clientId);
    if (!client) return;

    const { conversationId, userId } = data;
    if (!conversationId) {
      this.sendError(client.ws, '会话ID不能为空');
      return;
    }

    // 设置用户ID
    if (userId && !client.userId) {
      client.userId = userId;
      
      // 添加到用户连接映射
      if (!this.userConnections.has(userId)) {
        this.userConnections.set(userId, new Set());
      }
      this.userConnections.get(userId).add(clientId);
    }

    // 加入会话
    client.conversations.add(conversationId);

    // 发送确认消息
    this.sendToClient(client.ws, {
      type: 'joined_conversation',
      data: {
        conversationId: conversationId,
        message: '成功加入会话'
      }
    });

    // 广播用户加入消息到会话
    this.broadcastToConversation(conversationId, {
      type: 'user_joined',
      data: {
        conversationId: conversationId,
        userId: client.userId,
        message: '用户加入会话'
      }
    }, clientId); // 排除发送者
  }

  // 离开会话处理器
  handleLeaveConversation(clientId, data) {
    const client = this.clients.get(clientId);
    if (!client) return;

    const { conversationId } = data;
    if (!conversationId) {
      this.sendError(client.ws, '会话ID不能为空');
      return;
    }

    // 离开会话
    client.conversations.delete(conversationId);

    // 发送确认消息
    this.sendToClient(client.ws, {
      type: 'left_conversation',
      data: {
        conversationId: conversationId,
        message: '已离开会话'
      }
    });

    // 广播用户离开消息到会话
    this.broadcastToConversation(conversationId, {
      type: 'user_left',
      data: {
        conversationId: conversationId,
        userId: client.userId,
        message: '用户离开会话'
      }
    });
  }

  // 发送消息给客户端
  sendToClient(ws, message) {
    if (ws.readyState === 1) { // WebSocket.OPEN
      ws.send(JSON.stringify(message));
    }
  }

  // 发送错误消息
  sendError(ws, errorMessage) {
    this.sendToClient(ws, {
      type: 'error',
      data: {
        message: errorMessage,
        timestamp: Date.now()
      }
    });
  }

  // 广播消息到会话（不包括排除的客户端）
  broadcastToConversation(conversationId, message, excludeClientId = null) {
    this.clients.forEach((client, clientId) => {
      if (client.conversations.has(conversationId) && clientId !== excludeClientId) {
        this.sendToClient(client.ws, message);
      }
    });
  }

  // 发送消息回执
  sendMessageReceipt(conversationId, messageId, localId) {
    this.broadcastToConversation(conversationId, {
      type: 'message_receipt',
      data: {
        conversationId: conversationId,
        messageId: messageId,
        localId: localId,
        status: 'sent',
        timestamp: Date.now()
      }
    });
  }

  // 发送新消息
  sendNewMessage(conversationId, message) {
    this.broadcastToConversation(conversationId, {
      type: 'new_message',
      data: {
        conversationId: conversationId,
        message: message,
        sender: {
          userId: message.sender,
          isSystem: true
        },
        timestamp: Date.now()
      }
    });
  }

  // 发送撤回消息
  sendRevokeMessage(conversationId, messageId) {
    this.broadcastToConversation(conversationId, {
      type: 'message_revoked',
      data: {
        conversationId: conversationId,
        messageId: messageId,
        timestamp: Date.now()
      }
    });
  }

  // 发送会话更新
  sendConversationUpdate(conversationId, updateType, updateData) {
    this.broadcastToConversation(conversationId, {
      type: 'conversation_update',
      data: {
        conversationId: conversationId,
        updateType: updateType,
        updateData: updateData,
        timestamp: Date.now()
      }
    });
  }

  // 心跳检测
  startHeartbeat() {
    setInterval(() => {
      this.clients.forEach((client, clientId) => {
        if (!client.isAlive) {
          console.log(`客户端心跳超时，断开连接: ${clientId}`);
          client.ws.terminate();
          this.handleDisconnection(clientId);
          return;
        }

        client.isAlive = false;
        if (client.ws.readyState === 1) {
          client.ws.ping();
        }
      });
    }, 30000); // 30秒检测一次
  }

  // 获取统计信息
  getStats() {
    return {
      totalClients: this.clients.size,
      totalUsers: this.userConnections.size,
      totalConversations: new Set(
        Array.from(this.clients.values()).flatMap(client => Array.from(client.conversations))
      ).size
    };
  }
}

export default WebSocketManager;