const express = require('express');
const router = express.Router();
const messageService = require('../services/messageService');

// 发送消息
router.post('/send', async (req, res) => {
  try {
    const newMessage = await messageService.createMessage(req.body);
    
    
    
    res.json({
      code: 200,
      data: newMessage,
      message: '消息发送成功'
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '消息发送失败'
    });
  }
});

module.exports = router;