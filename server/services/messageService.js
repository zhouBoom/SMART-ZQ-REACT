const fs = require('fs/promises');
const path = require('path');

// 定义Mock数据文件路径
const MOCK_DATA_PATH = path.join(__dirname, '../data/mock.json');

// 创建消息
const createMessage = async (messageData) => {
  try {
    const data = await fs.readFile(MOCK_DATA_PATH, 'utf8');
    const mockData = JSON.parse(data);
    
    // 生成新消息ID
    const newMessageId = mockData.messages.length > 0 
      ? Math.max(...mockData.messages.map(m => m.id)) + 1 
      : 1;
    
    const newMessage = {
      id: newMessageId,
      ...messageData,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      status: 'sent'
    };
    
    mockData.messages.push(newMessage);
    
    // 更新会话的最后一条消息
    const conversation = mockData.conversations.find(c => c.id === newMessage.conv_id);
    if (conversation) {
      conversation.last_msg = newMessage.content;
      conversation.last_time = newMessage.timestamp;
      conversation.is_read = '1'; // 标记为已读
    }
    
    await fs.writeFile(MOCK_DATA_PATH, JSON.stringify(mockData, null, 2), 'utf8');
    
    return newMessage;
  } catch (error) {
    console.error('创建消息失败:', error);
    throw error;
  }
};

module.exports = {
  createMessage
};