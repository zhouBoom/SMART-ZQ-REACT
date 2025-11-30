const express = require('express');
const router = express.Router();
const conversationService = require('../services/conversationService');

// 获取会话列表
router.get('/list', async (req, res) => {
  try {
    const conversations = await conversationService.getConversations();
    res.json({
      code: 200,
      data: conversations,
      message: '获取会话列表成功'
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取会话列表失败'
    });
  }
});

// 获取会话详情
router.get('/:id', async (req, res) => {
  try {
    const conversation = await conversationService.getConversationById(req.params.id);
    if (conversation) {
      res.json({
        code: 200,
        data: conversation,
        message: '获取会话详情成功'
      });
    } else {
      res.status(404).json({
        code: 404,
        message: '会话不存在'
      });
    }
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取会话详情失败'
    });
  }
});

// 创建会话
router.post('/', async (req, res) => {
  try {
    const newConversation = await conversationService.createConversation(req.body);
    res.json({
      code: 200,
      data: newConversation,
      message: '创建会话成功'
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '创建会话失败'
    });
  }
});

module.exports = router;