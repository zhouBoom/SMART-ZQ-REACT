const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const dataStorage = require('../utils/dataStorage');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.json({
        stat: 0,
        msg: "未授权访问",
        code: 401,
        data: null
      });
    }

    const token = authHeader.substring(7);
    const user = await dataStorage.getUserByToken(token);
    
    if (!user) {
      return res.json({
        stat: 0,
        msg: "无效token",
        code: 401,
        data: null
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('认证失败:', error);
    res.json({
      stat: 0,
      msg: "认证失败",
      code: 500,
      data: null
    });
  }
};

router.get('/list/:conversationId', authenticateToken, async (req, res) => {
  try {
    const conversationId = parseInt(req.params.conversationId);
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    
    const conversation = await dataStorage.getConversationById(conversationId);
    if (!conversation) {
      return res.json({
        stat: 0,
        msg: "会话不存在",
        code: 404,
        data: null
      });
    }
    
    const messagesData = await dataStorage.getMessagesByConversationId(conversationId, page, pageSize);
    
    res.json({
      stat: 1,
      msg: "获取消息列表成功",
      code: 200,
      data: messagesData
    });
  } catch (error) {
    console.error('获取消息列表失败:', error);
    res.json({
      stat: 0,
      msg: "获取消息列表失败",
      code: 500,
      data: null
    });
  }
});

router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { conversation_id, content, type = 'TEXT', receiver } = req.body;
    
    if (!conversation_id || !content) {
      return res.json({
        stat: 0,
        msg: "必要参数不能为空",
        code: 400,
        data: null
      });
    }
    
    const conversation = await dataStorage.getConversationById(conversation_id);
    if (!conversation) {
      return res.json({
        stat: 0,
        msg: "会话不存在",
        code: 404,
        data: null
      });
    }
    
    const message = {
      id: uuidv4(),
      msgid: undefined,
      conversation_id,
      content,
      sender: req.user.wx_userid,
      receiver: receiver || conversation.wx_userid,
      timestamp: Date.now(),
      type,
      isSelf: true,
      status: 'sending',
      avatar: req.user.avatar
    };
    
    const savedMessage = await dataStorage.addMessage(message);
    savedMessage.status = 'sent';
    
    const io = req.app.get('io');
    io.to(`conversation_${conversation_id}`).emit('new_message', {
      conversationId: conversation_id,
      message: savedMessage
    });
    
    res.json({
      stat: 1,
      msg: "发送消息成功",
      code: 200,
      data: savedMessage
    });
    
    setTimeout(async () => {
      try {
        const autoReplyMessage = {
          id: uuidv4(),
          msgid: undefined,
          conversation_id,
          content: "已收到您的消息，我们会尽快回复。",
          sender: conversation.wx_userid,
          receiver: req.user.wx_userid,
          timestamp: Date.now() + 1000,
          type: 'TEXT',
          isSelf: false,
          status: 'sent',
          avatar: conversation.avatar
        };
        
        const savedReply = await dataStorage.addMessage(autoReplyMessage);
        
        io.to(`conversation_${conversation_id}`).emit('new_message', {
          conversationId: conversation_id,
          message: savedReply
        });
      } catch (error) {
        console.error('自动回复失败:', error);
      }
    }, 2000);
    
  } catch (error) {
    console.error('发送消息失败:', error);
    res.json({
      stat: 0,
      msg: "发送消息失败",
      code: 500,
      data: null
    });
  }
});

router.post('/read', authenticateToken, async (req, res) => {
  try {
    const { message_ids } = req.body;
    
    if (!message_ids || !Array.isArray(message_ids)) {
      return res.json({
        stat: 0,
        msg: "消息ID列表不能为空",
        code: 400,
        data: null
      });
    }
    
    res.json({
      stat: 1,
      msg: "标记已读成功",
      code: 200,
      data: {}
    });
  } catch (error) {
    console.error('标记已读失败:', error);
    res.json({
      stat: 0,
      msg: "标记已读失败",
      code: 500,
      data: null
    });
  }
});

router.delete('/:messageId', authenticateToken, async (req, res) => {
  try {
    const messageId = req.params.messageId;
    
    res.json({
      stat: 1,
      msg: "删除消息成功",
      code: 200,
      data: {}
    });
  } catch (error) {
    console.error('删除消息失败:', error);
    res.json({
      stat: 0,
      msg: "删除消息失败",
      code: 500,
      data: null
    });
  }
});

module.exports = router;