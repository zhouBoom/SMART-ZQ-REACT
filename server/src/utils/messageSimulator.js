// 消息模拟器 - 用于自动推送消息
import { wsManager } from '../websocket/wsManager.js';

class MessageSimulator {
  constructor() {
    this.isRunning = false;
    this.intervals = new Map();
  }

  // 开始模拟消息推送
  start() {
    if (this.isRunning) {
      console.log('消息模拟器已在运行');
      return;
    }

    this.isRunning = true;
    console.log('启动消息模拟器...');

    // 模拟不同类型的消息推送
    this.simulateNewMessages();
    this.simulateConversationUpdates();
    this.simulateMessageStatusUpdates();
    
    console.log('消息模拟器已启动');
  }

  // 停止模拟
  stop() {
    this.isRunning = false;
    
    // 清除所有定时器
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals.clear();
    
    console.log('消息模拟器已停止');
  }

  // 模拟新消息推送
  simulateNewMessages() {
    const interval = setInterval(() => {
      if (!this.isRunning) return;

      try {
        // 随机选择一个会话
        const conversations = [1001, 1002, 1003, 1004, 1005];
        const randomConv = conversations[Math.floor(Math.random() * conversations.length)];
        
        // 模拟不同类型的消息
        const messageTypes = ['text', 'image', 'file'];
        const messageType = messageTypes[Math.floor(Math.random() * messageTypes.length)];
        
        const mockMessage = {
          id: Date.now(),
          conversationId: randomConv,
          sender: 'customer_' + Math.floor(Math.random() * 100),
          content: this.generateMockContent(messageType),
          type: messageType,
          timestamp: new Date().toISOString(),
          status: 'sent'
        };

        // 推送新消息
        wsManager.sendNewMessage(randomConv, mockMessage);
        console.log(`[消息模拟器] 推送新消息到会话 ${randomConv}:`, mockMessage.content);
        
      } catch (error) {
        console.error('[消息模拟器] 推送新消息失败:', error);
      }
    }, 5000); // 每5秒推送一条消息

    this.intervals.set('new_messages', interval);
  }

  // 模拟会话更新推送
  simulateConversationUpdates() {
    const interval = setInterval(() => {
      if (!this.isRunning) return;

      try {
        const conversations = [1001, 1002, 1003, 1004, 1005];
        const randomConv = conversations[Math.floor(Math.random() * conversations.length)];
        
        const updateTypes = ['unread_count', 'last_message', 'status'];
        const updateType = updateTypes[Math.floor(Math.random() * updateTypes.length)];
        
        let updateData = {};
        switch (updateType) {
          case 'unread_count':
            updateData = { unread_count: Math.floor(Math.random() * 10) };
            break;
          case 'last_message':
            updateData = { 
              last_message: '最新消息_' + Date.now(),
              last_time: new Date().toISOString()
            };
            break;
          case 'status':
            updateData = { status: Math.random() > 0.5 ? 'active' : 'inactive' };
            break;
        }

        // 推送会话更新
        wsManager.sendConversationUpdate(randomConv, updateType, updateData);
        console.log(`[消息模拟器] 推送会话更新 ${randomConv}: ${updateType}`, updateData);
        
      } catch (error) {
        console.error('[消息模拟器] 推送会话更新失败:', error);
      }
    }, 8000); // 每8秒推送一次更新

    this.intervals.set('conversation_updates', interval);
  }

  // 模拟消息状态更新推送
  simulateMessageStatusUpdates() {
    const interval = setInterval(() => {
      if (!this.isRunning) return;

      try {
        const conversations = [1001, 1002, 1003, 1004, 1005];
        const randomConv = conversations[Math.floor(Math.random() * conversations.length)];
        
        const statusTypes = ['read', 'delivered', 'failed'];
        const status = statusTypes[Math.floor(Math.random() * statusTypes.length)];
        
        const messageId = 'msg_' + Date.now();

        // 推送消息状态更新
        wsManager.broadcastToConversation(randomConv, {
          type: 'message_status_update',
          data: {
            conversationId: randomConv,
            messageId: messageId,
            status: status,
            timestamp: Date.now()
          }
        });
        console.log(`[消息模拟器] 推送消息状态更新 ${randomConv}: ${status}`);
        
      } catch (error) {
        console.error('[消息模拟器] 推送消息状态更新失败:', error);
      }
    }, 6000); // 每6秒推送一次状态更新

    this.intervals.set('message_status_updates', interval);
  }

  // 生成模拟内容
  generateMockContent(type) {
    const textMessages = [
      '你好，请问有什么可以帮助您的吗？',
      '我对这个产品很感兴趣，能详细介绍一下吗？',
      '请问什么时候可以发货？',
      '这个商品有优惠活动吗？',
      '我已经下单了，什么时候能收到？',
      '谢谢您的帮助！',
      '还有其他颜色可选吗？',
      '这个价格还能再优惠一些吗？',
      '请问支持货到付款吗？',
      '商品质量怎么样？'
    ];

    switch (type) {
      case 'text':
        return textMessages[Math.floor(Math.random() * textMessages.length)];
      case 'image':
        return 'https://via.placeholder.com/150';
      case 'file':
        return {
          name: '文档_' + Date.now() + '.pdf',
          size: Math.floor(Math.random() * 1000000) + 100000,
          url: 'https://via.placeholder.com/150'
        };
      default:
        return '这是一条模拟消息';
    }
  }

  // 获取状态
  getStatus() {
    return {
      isRunning: this.isRunning,
      activeIntervals: this.intervals.size,
      intervalTypes: Array.from(this.intervals.keys())
    };
  }
}

// 创建全局实例
const messageSimulator = new MessageSimulator();

export { messageSimulator };