import fs from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = join(__dirname, '../data');
const USERS_FILE = join(DATA_DIR, 'users.json');
const CONVERSATIONS_FILE = join(DATA_DIR, 'conversations.json');
const MESSAGES_FILE = join(DATA_DIR, 'messages.json');
const UPLOADS_FILE = join(DATA_DIR, 'uploads.json');

// 确保数据目录存在
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

// 读取 JSON 文件
export async function readJsonFile(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

// 写入 JSON 文件
export async function writeJsonFile(filePath, data) {
  await ensureDataDir();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// 初始化 mock 数据
export async function initializeMockData() {
  await ensureDataDir();

  // 初始化用户数据
  const usersExists = await readJsonFile(USERS_FILE);
  if (!usersExists) {
    const mockUsers = {
      users: [
        {
          id: 1,
          workcode: 'admin001',
          name: '管理员',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3b3JrY29kZSI6ImFkbWluMDAxIiwiZXhwIjoxNzM1NjgwMDAwfQ.mock_token'
        }
      ]
    };
    await writeJsonFile(USERS_FILE, mockUsers);
  }

  // 初始化会话数据
  const conversationsExists = await readJsonFile(CONVERSATIONS_FILE);
  if (!conversationsExists) {
    const mockConversations = {
      list: [
        {
          staff_workcode: 'admin001',
          user_id: 1001,
          id: 1,
          wx_userid: 'user_001',
          wx_ext_userid: 'external_user_001',
          wx_user_name: '张三',
          chat_name: '张三的会话',
          wx_ext_name: '外部用户张三',
          is_read: '1',
          status: 'active',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          last_msg: '你好，请问有什么可以帮助您的吗？',
          last_time: '2024-01-15 10:30:00',
          unread_count: 2,
          created_at: '2024-01-15 10:00:00'
        },
        {
          staff_workcode: 'admin001',
          user_id: 1002,
          id: 2,
          wx_userid: 'user_002',
          wx_ext_userid: 'external_user_002',
          wx_user_name: '李四',
          chat_name: '李四的会话',
          wx_ext_name: '外部用户李四',
          is_read: '0',
          status: 'active',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          last_msg: '这个产品还有其他颜色吗？',
          last_time: '2024-01-15 09:15:00',
          unread_count: 0,
          created_at: '2024-01-15 09:00:00'
        },
        {
          staff_workcode: 'admin001',
          user_id: 1003,
          id: 3,
          wx_userid: 'user_003',
          wx_ext_userid: 'external_user_003',
          wx_user_name: '王五',
          chat_name: '王五的会话',
          wx_ext_name: '外部用户王五',
          is_read: '1',
          status: 'active',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          last_msg: '好的，谢谢您的帮助！',
          last_time: '2024-01-14 16:45:00',
          unread_count: 1,
          created_at: '2024-01-14 16:00:00'
        }
      ],
      page: 1,
      pageSize: 20,
      total_page: 1,
      total_rows: 3
    };
    await writeJsonFile(CONVERSATIONS_FILE, mockConversations);
  }

  // 初始化消息数据
  const messagesExists = await readJsonFile(MESSAGES_FILE);
  if (!messagesExists) {
    const mockMessages = {
      messages: [
        {
          msgid: uuidv4(),
          id: '1',
          conv_id: 1,
          content: '你好，请问有什么可以帮助您的吗？',
          sender: 'user_001',
          receiver: 'admin001',
          timestamp: new Date('2024-01-15T10:30:00').getTime(),
          type: 'TEXT',
          isSelf: false,
          status: 'sent',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          send_time: '2024-01-15 10:30:00',
          workcode: 'admin001',
          wx_userid: 'user_001',
          wx_corp_id: 'corp_001'
        },
        {
          msgid: uuidv4(),
          id: '2',
          conv_id: 1,
          content: '我想了解一下你们的产品',
          sender: 'admin001',
          receiver: 'user_001',
          timestamp: new Date('2024-01-15T10:31:00').getTime(),
          type: 'TEXT',
          isSelf: true,
          status: 'sent',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          send_time: '2024-01-15 10:31:00',
          workcode: 'admin001',
          wx_userid: 'user_001',
          wx_corp_id: 'corp_001'
        },
        {
          msgid: uuidv4(),
          id: '3',
          conv_id: 2,
          content: '这个产品还有其他颜色吗？',
          sender: 'user_002',
          receiver: 'admin001',
          timestamp: new Date('2024-01-15T09:15:00').getTime(),
          type: 'TEXT',
          isSelf: false,
          status: 'sent',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          send_time: '2024-01-15 09:15:00',
          workcode: 'admin001',
          wx_userid: 'user_002',
          wx_corp_id: 'corp_001'
        }
      ]
    };
    await writeJsonFile(MESSAGES_FILE, mockMessages);
  }

  // 初始化上传文件数据
  const uploadsExists = await readJsonFile(UPLOADS_FILE);
  if (!uploadsExists) {
    const mockUploads = {
      uploads: []
    };
    await writeJsonFile(UPLOADS_FILE, mockUploads);
  }
}

// 用户数据操作
export const userModel = {
  async getUsers() {
    const data = await readJsonFile(USERS_FILE);
    return data?.users || [];
  },

  async getUserByWorkcode(workcode) {
    const users = await this.getUsers();
    return users.find(user => user.workcode === workcode);
  },

  async getUserByToken(token) {
    const users = await this.getUsers();
    return users.find(user => user.token === token);
  }
};

// 会话数据操作
export const conversationModel = {
  async getConversations() {
    const data = await readJsonFile(CONVERSATIONS_FILE);
    return data || { list: [], page: 1, pageSize: 20, total_page: 0, total_rows: 0 };
  },

  async getConversationById(id) {
    const conversations = await this.getConversations();
    return conversations.list.find(conv => conv.id === id);
  },

  async updateConversation(id, updates) {
    const conversations = await this.getConversations();
    const index = conversations.list.findIndex(conv => conv.id === id);
    if (index !== -1) {
      conversations.list[index] = { ...conversations.list[index], ...updates };
      await writeJsonFile(CONVERSATIONS_FILE, conversations);
      return conversations.list[index];
    }
    return null;
  },

  async addConversation(conversation) {
    const conversations = await this.getConversations();
    const newConv = {
      ...conversation,
      id: conversations.list.length > 0 ? Math.max(...conversations.list.map(c => c.id)) + 1 : 1,
      created_at: new Date().toISOString()
    };
    conversations.list.unshift(newConv);
    conversations.total_rows += 1;
    await writeJsonFile(CONVERSATIONS_FILE, conversations);
    return newConv;
  }
};

// 消息数据操作
export const messageModel = {
  async getMessages() {
    const data = await readJsonFile(MESSAGES_FILE);
    return data?.messages || [];
  },

  async getMessagesByConvId(convId) {
    const messages = await this.getMessages();
    return messages.filter(msg => msg.conv_id === convId);
  },

  async addMessage(message) {
    const messages = await this.getMessages();
    const newMsg = {
      ...message,
      msgid: message.msgid || uuidv4(),
      id: message.id || Date.now().toString(),
      timestamp: message.timestamp || Date.now(),
      send_time: message.send_time || new Date().toLocaleString('zh-CN')
    };
    messages.push(newMsg);
    await writeJsonFile(MESSAGES_FILE, { messages });
    return newMsg;
  },

  async updateMessageStatus(msgid, status) {
    const messages = await this.getMessages();
    const index = messages.findIndex(msg => msg.msgid === msgid);
    if (index !== -1) {
      messages[index].status = status;
      await writeJsonFile(MESSAGES_FILE, { messages });
      return messages[index];
    }
    return null;
  }
};

// 上传文件数据操作
export const uploadModel = {
  async getUploads() {
    const data = await readJsonFile(UPLOADS_FILE);
    return data?.uploads || [];
  },

  async addUpload(upload) {
    const uploads = await this.getUploads();
    const newUpload = {
      ...upload,
      id: uuidv4(),
      upload_time: new Date().toISOString()
    };
    uploads.push(newUpload);
    await writeJsonFile(UPLOADS_FILE, { uploads });
    return newUpload;
  }
};