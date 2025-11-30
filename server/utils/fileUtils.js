const fs = require('fs').promises;
const path = require('path');

const MOCK_DATA_PATH = path.join(__dirname, '../data/mockData.json');

// 读取mock数据
const readMockData = async () => {
  try {
    const data = await fs.readFile(MOCK_DATA_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('读取mock数据失败:', error);
    throw error;
  }
};

// 写入mock数据
const writeMockData = async (data) => {
  try {
    await fs.writeFile(MOCK_DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('写入mock数据失败:', error);
    throw error;
  }
};

module.exports = {
  readMockData,
  writeMockData
};
