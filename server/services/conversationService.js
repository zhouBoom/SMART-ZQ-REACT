const fs = require('fs/promises');
const path = require('path');

// 定义Mock数据文件路径
const MOCK_DATA_PATH = path.join(__dirname, '../data/mock.json');

// 获取会话列表
const getConversations = async () => {
  try {
    const data = await fs.readFile(MOCK_DATA_PATH, 'utf8');
    const mockData = JSON.parse(data);
    return mockData.conversations;
  } catch (error) {
    console.error('获取会话列表失败:', error);
    throw error;
  }
};

// 根据ID获取会话
const getConversationById = async (id) => {
  try {
    const data = await fs.readFile(MOCK_DATA_PATH, 'utf8');
    const mockData = JSON.parse(data);
    return mockData.conversations.find(conversation => conversation.id === parseInt(id));
  } catch (error) {
    console.error('获取会话详情失败:', error);
    throw error;
  }
};

// 创建会话
const createConversation = async (conversationData) => {
  try {
    const data = await fs.readFile(MOCK_DATA_PATH, 'utf8');
    const mockData = JSON.parse(data);
    
    // 生成新会话ID
    const newConversationId = mockData.conversations.length > 0 
      ? Math.max(...mockData.conversations.map(c => c.id)) + 1 
      : 1;
    
    const newConversation = {
      id: newConversationId,
      ...conversationData,
      create_time: new Date().toISOString().slice(0, 19).replace('T', ' '),
      last_time: new Date().toISOString().slice(0, 19).replace('T', ' '),
      is_read: '0'
    };
    
    mockData.conversations.push(newConversation);
    await fs.writeFile(MOCK_DATA_PATH, JSON.stringify(mockData, null, 2), 'utf8');
    
    return newConversation;
  } catch (error) {
    console.error('创建会话失败:', error);
    throw error;
  }
};

module.exports = {
  getConversations,
  getConversationById,
  createConversation
};