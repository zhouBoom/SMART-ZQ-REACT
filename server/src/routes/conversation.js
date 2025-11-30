import express from 'express';
import { conversationModel } from '../utils/mockData.js';

const router = express.Router();

// 获取会话列表
router.post('/conversation/list', async (req, res) => {
  try {
    const { page = 1, page_size = 20 } = req.body;
    
    console.log('获取会话列表请求:', { page, page_size });
    
    const conversations = await conversationModel.getConversations();
    
    // 模拟分页
    const startIndex = (page - 1) * page_size;
    const endIndex = startIndex + page_size;
    const paginatedList = conversations.list.slice(startIndex, endIndex);
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        ...conversations,
        list: paginatedList,
        page: page,
        pageSize: page_size
      }
    };
    
    console.log('会话列表响应:', response.data);
    res.json(response);
  } catch (error) {
    console.error('获取会话列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取会话列表失败',
      data: null
    });
  }
});

// 设置当前会话
router.post('/conversation/current/set', async (req, res) => {
  try {
    const { conv_id } = req.body;
    
    console.log('设置当前会话请求:', { conv_id });
    
    if (!conv_id) {
      return res.status(400).json({
        code: 400,
        message: '会话ID不能为空',
        data: null
      });
    }
    
    const conversation = await conversationModel.getConversationById(conv_id);
    
    if (!conversation) {
      return res.status(404).json({
        code: 404,
        message: '会话不存在',
        data: null
      });
    }
    
    // 更新会话已读状态
    await conversationModel.updateConversation(conv_id, { 
      is_read: '1',
      unread_count: 0 
    });
    
    const response = {
      code: 200,
      message: 'success',
      data: conversation
    };
    
    console.log('设置当前会话响应:', response.data);
    res.json(response);
  } catch (error) {
    console.error('设置当前会话失败:', error);
    res.status(500).json({
      code: 500,
      message: '设置当前会话失败',
      data: null
    });
  }
});

// 获取会话详情
router.get('/conversation/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('获取会话详情请求:', { id });
    
    const conversation = await conversationModel.getConversationById(parseInt(id));
    
    if (!conversation) {
      return res.status(404).json({
        code: 404,
        message: '会话不存在',
        data: null
      });
    }
    
    const response = {
      code: 200,
      message: 'success',
      data: conversation
    };
    
    res.json(response);
  } catch (error) {
    console.error('获取会话详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取会话详情失败',
      data: null
    });
  }
});

// 创建新会话
router.post('/conversation/create', async (req, res) => {
  try {
    const conversationData = req.body;
    
    console.log('创建会话请求:', conversationData);
    
    const newConversation = await conversationModel.addConversation({
      ...conversationData,
      staff_workcode: conversationData.staff_workcode || 'admin001',
      status: 'active',
      is_read: '0',
      unread_count: 0,
      last_time: new Date().toLocaleString('zh-CN')
    });
    
    const response = {
      code: 200,
      message: 'success',
      data: newConversation
    };
    
    console.log('创建会话响应:', response.data);
    res.json(response);
  } catch (error) {
    console.error('创建会话失败:', error);
    res.status(500).json({
      code: 500,
      message: '创建会话失败',
      data: null
    });
  }
});

export default router;