const express = require('express');
const router = express.Router();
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

router.post('/list', authenticateToken, async (req, res) => {
  try {
    const { page = 1, page_size = 10 } = req.body;
    const conversations = await dataStorage.getConversations();
    
    const total_rows = conversations.length;
    const total_page = Math.ceil(total_rows / page_size);
    const start = (page - 1) * page_size;
    const end = start + page_size;
    const list = conversations.slice(start, end);
    
    res.json({
      stat: 1,
      msg: "获取会话列表成功",
      code: 200,
      data: {
        list,
        page,
        pageSize: page_size,
        total_page,
        total_rows
      }
    });
  } catch (error) {
    console.error('获取会话列表失败:', error);
    res.json({
      stat: 0,
      msg: "获取会话列表失败",
      code: 500,
      data: null
    });
  }
});

router.post('/current/set', authenticateToken, async (req, res) => {
  try {
    const { conv_id } = req.body;
    
    if (!conv_id) {
      return res.json({
        stat: 0,
        msg: "会话ID不能为空",
        code: 400,
        data: null
      });
    }
    
    const conversation = await dataStorage.getConversationById(conv_id);
    if (!conversation) {
      return res.json({
        stat: 0,
        msg: "会话不存在",
        code: 404,
        data: null
      });
    }
    
    await dataStorage.updateConversationReadStatus(conv_id, "1");
    
    res.json({
      stat: 1,
      msg: "设置当前会话成功",
      code: 200,
      data: {}
    });
  } catch (error) {
    console.error('设置当前会话失败:', error);
    res.json({
      stat: 0,
      msg: "设置当前会话失败",
      code: 500,
      data: null
    });
  }
});

router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { 
      wx_userid, 
      wx_ext_userid, 
      wx_user_name, 
      chat_name, 
      wx_ext_name,
      avatar 
    } = req.body;
    
    if (!wx_userid || !wx_user_name) {
      return res.json({
        stat: 0,
        msg: "必要参数不能为空",
        code: 400,
        data: null
      });
    }
    
    const newConversation = {
      staff_workcode: req.user.staff_workcode,
      user_id: req.user.user_id,
      wx_userid,
      wx_ext_userid: wx_ext_userid || wx_userid,
      wx_user_name,
      chat_name: chat_name || wx_user_name,
      wx_ext_name: wx_ext_name || wx_user_name,
      is_read: "0",
      status: "active",
      avatar: avatar || "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif",
      last_msg: "",
      last_time: new Date().toLocaleString('zh-CN')
    };
    
    const conversation = await dataStorage.addConversation(newConversation);
    
    res.json({
      stat: 1,
      msg: "创建会话成功",
      code: 200,
      data: conversation
    });
  } catch (error) {
    console.error('创建会话失败:', error);
    res.json({
      stat: 0,
      msg: "创建会话失败",
      code: 500,
      data: null
    });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const conversationId = parseInt(req.params.id);
    const conversation = await dataStorage.getConversationById(conversationId);
    
    if (!conversation) {
      return res.json({
        stat: 0,
        msg: "会话不存在",
        code: 404,
        data: null
      });
    }
    
    res.json({
      stat: 1,
      msg: "获取会话详情成功",
      code: 200,
      data: conversation
    });
  } catch (error) {
    console.error('获取会话详情失败:', error);
    res.json({
      stat: 0,
      msg: "获取会话详情失败",
      code: 500,
      data: null
    });
  }
});

module.exports = router;