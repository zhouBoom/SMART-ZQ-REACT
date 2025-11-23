const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

class DataStorage {
  constructor() {
    this.initialized = false;
  }

  async initialize() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      
      const defaultUsers = {
        users: [
          {
            id: 1,
            staff_workcode: "ADMIN001",
            user_id: 1001,
            wx_userid: "admin_user",
            wx_user_name: "管理员",
            avatar: "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif",
            token: "fixed_token_123456789"
          }
        ]
      };

      const defaultConversations = {
        conversations: [
          {
            id: 1,
            staff_workcode: "ADMIN001",
            user_id: 1001,
            wx_userid: "customer_001",
            wx_ext_userid: "external_001",
            wx_user_name: "张三",
            chat_name: "客户咨询",
            wx_ext_name: "张三客户",
            is_read: "1",
            status: "active",
            avatar: "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif",
            last_msg: "你好，请问有什么可以帮助您的？",
            last_time: "2024-01-15 14:30:00"
          },
          {
            id: 2,
            staff_workcode: "ADMIN001",
            user_id: 1001,
            wx_userid: "customer_002",
            wx_ext_userid: "external_002",
            wx_user_name: "李四",
            chat_name: "技术支持",
            wx_ext_name: "李四客户",
            is_read: "0",
            status: "active",
            avatar: "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif",
            last_msg: "系统出现问题，需要技术支持",
            last_time: "2024-01-15 15:45:00"
          }
        ]
      };

      const defaultMessages = {
        messages: [
          {
            id: "msg_001",
            msgid: 1001,
            conversation_id: 1,
            content: "你好，请问有什么可以帮助您的？",
            sender: "customer_001",
            receiver: "admin_user",
            timestamp: 1705318200000,
            type: "TEXT",
            isSelf: false,
            status: "sent",
            avatar: "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif"
          },
          {
            id: "msg_002",
            msgid: 1002,
            conversation_id: 1,
            content: "我想了解一下产品的价格",
            sender: "admin_user",
            receiver: "customer_001",
            timestamp: 1705318260000,
            type: "TEXT",
            isSelf: true,
            status: "sent",
            avatar: "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif"
          },
          {
            id: "msg_003",
            msgid: 1003,
            conversation_id: 2,
            content: "系统出现问题，需要技术支持",
            sender: "customer_002",
            receiver: "admin_user",
            timestamp: 1705322700000,
            type: "TEXT",
            isSelf: false,
            status: "sent",
            avatar: "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif"
          }
        ]
      };

      try {
        await fs.access(USERS_FILE);
      } catch {
        await fs.writeFile(USERS_FILE, JSON.stringify(defaultUsers, null, 2));
      }

      try {
        await fs.access(CONVERSATIONS_FILE);
      } catch {
        await fs.writeFile(CONVERSATIONS_FILE, JSON.stringify(defaultConversations, null, 2));
      }

      try {
        await fs.access(MESSAGES_FILE);
      } catch {
        await fs.writeFile(MESSAGES_FILE, JSON.stringify(defaultMessages, null, 2));
      }

      this.initialized = true;
      console.log('数据存储初始化完成');
    } catch (error) {
      console.error('数据存储初始化失败:', error);
      throw error;
    }
  }

  async readData(filename) {
    try {
      const data = await fs.readFile(filename, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`读取文件 ${filename} 失败:`, error);
      throw error;
    }
  }

  async writeData(filename, data) {
    try {
      await fs.writeFile(filename, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error(`写入文件 ${filename} 失败:`, error);
      throw error;
    }
  }

  async getUsers() {
    const data = await this.readData(USERS_FILE);
    return data.users;
  }

  async getConversations() {
    const data = await this.readData(CONVERSATIONS_FILE);
    return data.conversations;
  }

  async getMessages() {
    const data = await this.readData(MESSAGES_FILE);
    return data.messages;
  }

  async addConversation(conversation) {
    const conversations = await this.getConversations();
    const newConversation = {
      ...conversation,
      id: Math.max(...conversations.map(c => c.id), 0) + 1
    };
    conversations.push(newConversation);
    await this.writeData(CONVERSATIONS_FILE, { conversations });
    return newConversation;
  }

  async addMessage(message) {
    const messages = await this.getMessages();
    const newMessage = {
      ...message,
      msgid: Math.max(...messages.map(m => m.msgid || 0), 0) + 1
    };
    messages.push(newMessage);
    await this.writeData(MESSAGES_FILE, { messages });
    
    const conversations = await this.getConversations();
    const conversation = conversations.find(c => c.id === message.conversation_id);
    if (conversation) {
      conversation.last_msg = message.content;
      conversation.last_time = new Date().toLocaleString('zh-CN');
      await this.writeData(CONVERSATIONS_FILE, { conversations });
    }
    
    return newMessage;
  }

  async updateConversationReadStatus(conversationId, isRead) {
    const conversations = await this.getConversations();
    const conversation = conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.is_read = isRead;
      await this.writeData(CONVERSATIONS_FILE, { conversations });
    }
    return conversation;
  }

  async getUserByToken(token) {
    const users = await this.getUsers();
    return users.find(user => user.token === token);
  }

  async getConversationById(id) {
    const conversations = await this.getConversations();
    return conversations.find(c => c.id === id);
  }

  async getMessagesByConversationId(conversationId, page = 1, pageSize = 20) {
    const messages = await this.getMessages();
    const conversationMessages = messages
      .filter(m => m.conversation_id === conversationId)
      .sort((a, b) => b.timestamp - a.timestamp);
    
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedMessages = conversationMessages.slice(start, end);
    
    return {
      list: paginatedMessages.reverse(),
      total: conversationMessages.length,
      page,
      pageSize
    };
  }
}

module.exports = new DataStorage();