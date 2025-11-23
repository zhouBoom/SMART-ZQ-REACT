// Mock数据存储
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 初始化默认数据
const initializeData = () => {
  // 用户数据
  const defaultUsers = [
    {
      id: 1,
      staff_workcode: '224596',
      name: '客服小明',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=customer1'
    }
  ];

  // 会话列表数据
  const defaultConversations = [
    {
      staff_workcode: '224596',
      user_id: 1001,
      id: 1,
      wx_userid: 'user_1001',
      wx_ext_userid: 'ext_1001',
      wx_user_name: '张三',
      chat_name: '张三的会话',
      wx_ext_name: '企业微信用户',
      is_read: '1',
      status: 'active',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user1',
      last_msg: '您好，请问有什么可以帮助您的？',
      last_time: new Date().toISOString(),
      wx_corp_id: 'wx_corp_id_123456'
    },
    {
      staff_workcode: '224596',
      user_id: 1002,
      id: 2,
      wx_userid: 'user_1002',
      wx_ext_userid: 'ext_1002',
      wx_user_name: '李四',
      chat_name: '李四的会话',
      wx_ext_name: '企业微信用户',
      is_read: '1',
      status: 'active',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user2',
      last_msg: '感谢您的咨询',
      last_time: new Date(Date.now() - 3600000).toISOString(),
      wx_corp_id: 'wx_corp_id_123456'
    }
  ];

  // 消息数据
  const defaultMessages = [
    {
      id: 'msg_1',
      msgid: 1001,
      conv_id: 1,
      sender: 'user_1001',
      receiver: '224596',
      content: '你好，我想咨询一下产品信息',
      type: 'TEXT',
      timestamp: Date.now() - 7200000,
      isSelf: false
    },
    {
      id: 'msg_2',
      msgid: 1002,
      conv_id: 1,
      sender: '224596',
      receiver: 'user_1001',
      content: '您好，请问有什么可以帮助您的？',
      type: 'TEXT',
      timestamp: Date.now() - 7100000,
      isSelf: true
    },
    {
      id: 'msg_3',
      msgid: 1003,
      conv_id: 2,
      sender: 'user_1002',
      receiver: '224596',
      content: '请问退款流程是怎样的？',
      type: 'TEXT',
      timestamp: Date.now() - 3700000,
      isSelf: false
    },
    {
      id: 'msg_4',
      msgid: 1004,
      conv_id: 2,
      sender: '224596',
      receiver: 'user_1002',
      content: '感谢您的咨询',
      type: 'TEXT',
      timestamp: Date.now() - 3600000,
      isSelf: true
    }
  ];

  // 写入默认数据
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(defaultUsers, null, 2));
  }
  if (!fs.existsSync(CONVERSATIONS_FILE)) {
    fs.writeFileSync(CONVERSATIONS_FILE, JSON.stringify(defaultConversations, null, 2));
  }
  if (!fs.existsSync(MESSAGES_FILE)) {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(defaultMessages, null, 2));
  }
};

// 读取数据
const readData = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    return [];
  } catch (error) {
    console.error('读取数据失败:', error);
    return [];
  }
};

// 写入数据
const writeData = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('写入数据失败:', error);
    return false;
  }
};

// 获取会话列表
exports.getConversations = () => {
  return readData(CONVERSATIONS_FILE);
};

// 更新会话
exports.updateConversation = (conversationId, updates) => {
  const conversations = readData(CONVERSATIONS_FILE);
  const index = conversations.findIndex(c => c.id === conversationId);
  if (index !== -1) {
    conversations[index] = { ...conversations[index], ...updates };
    writeData(CONVERSATIONS_FILE, conversations);
    return conversations[index];
  }
  return null;
};

// 获取消息列表
exports.getMessages = (conversationId) => {
  const messages = readData(MESSAGES_FILE);
  return messages.filter(m => m.conv_id === conversationId);
};

// 添加消息
exports.addMessage = (message) => {
  const messages = readData(MESSAGES_FILE);
  const newMessage = {
    ...message,
    id: `msg_${Date.now()}`,
    msgid: Date.now()
  };
  messages.push(newMessage);
  writeData(MESSAGES_FILE, messages);
  
  // 更新会话的最后消息
  const conversations = readData(CONVERSATIONS_FILE);
  const index = conversations.findIndex(c => c.id === message.conv_id);
  if (index !== -1) {
    conversations[index].last_msg = message.content;
    conversations[index].last_time = new Date().toISOString();
    writeData(CONVERSATIONS_FILE, conversations);
  }
  
  return newMessage;
};

// 获取用户信息
exports.getUser = (workcode) => {
  const users = readData(USERS_FILE);
  return users.find(u => u.staff_workcode === workcode);
};

// 初始化数据
initializeData();

module.exports = exports;