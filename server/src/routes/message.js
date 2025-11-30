import express from 'express';
import { messageModel, conversationModel } from '../utils/mockData.js';
import { wsManager } from '../websocket/wsManager.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// 获取会话消息列表
router.get('/conversation/:convId/messages', async (req, res) => {
  try {
    const { convId } = req.params;
    const { page = 1, page_size = 50 } = req.query;
    
    console.log('获取会话消息列表请求:', { convId, page, page_size });
    
    const messages = await messageModel.getMessagesByConvId(parseInt(convId));
    
    // 按时间戳倒序排列（最新的在前）
    const sortedMessages = messages.sort((a, b) => b.timestamp - a.timestamp);
    
    // 分页
    const startIndex = (page - 1) * page_size;
    const endIndex = startIndex + page_size;
    const paginatedMessages = sortedMessages.slice(startIndex, endIndex);
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        messages: paginatedMessages.reverse(), // 前端期望时间升序
        total: messages.length,
        page: parseInt(page),
        page_size: parseInt(page_size),
        has_more: endIndex < messages.length
      }
    };
    
    console.log(`返回 ${paginatedMessages.length} 条消息`);
    res.json(response);
  } catch (error) {
    console.error('获取会话消息列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取会话消息列表失败',
      data: null
    });
  }
});

// 发送消息接口
router.post('/message/send', async (req, res) => {
  try {
    const { conv_id, content, msg_type = 'TEXT', local_id } = req.body;
    
    console.log('发送消息请求:', { conv_id, content, msg_type, local_id });
    
    if (!conv_id || !content) {
      return res.status(400).json({
        code: 400,
        message: '会话ID和消息内容不能为空',
        data: null
      });
    }
    
    // 获取会话信息
    const conversation = await conversationModel.getConversationById(conv_id);
    if (!conversation) {
      return res.status(404).json({
        code: 404,
        message: '会话不存在',
        data: null
      });
    }
    
    // 创建消息
    const messageData = {
      msgid: uuidv4(),
      id: local_id || Date.now().toString(),
      conv_id: conv_id,
      content: content,
      sender: 'admin001', // 当前用户
      receiver: conversation.wx_userid,
      timestamp: Date.now(),
      type: msg_type,
      isSelf: true,
      status: 'sending',
      avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
      send_time: new Date().toLocaleString('zh-CN'),
      workcode: 'admin001',
      wx_userid: conversation.wx_userid,
      wx_corp_id: 'corp_001',
      local_id: local_id
    };
    
    // 保存消息到数据库
    const savedMessage = await messageModel.addMessage(messageData);
    
    // 立即返回消息已发送状态
    const response = {
      code: 200,
      message: 'success',
      data: {
        msgid: savedMessage.msgid,
        local_id: local_id,
        status: 'sent',
        send_time: savedMessage.send_time
      }
    };
    
    res.json(response);
    
    // 异步更新消息状态为已发送
    setTimeout(async () => {
      await messageModel.updateMessageStatus(savedMessage.msgid, 'sent');
      
      // 更新会话的最后消息
      await conversationModel.updateConversation(conv_id, {
        last_msg: content,
        last_time: new Date().toLocaleString('zh-CN')
      });
      
      // 通过 WebSocket 发送消息回执
      wsManager.sendMessageReceipt(conv_id, savedMessage.msgid, local_id);
      
      // 模拟客服回复（3秒后）
      setTimeout(async () => {
        const replyMessage = {
          msgid: uuidv4(),
          id: Date.now().toString(),
          conv_id: conv_id,
          content: '您好，我已经收到您的消息，正在为您处理...',
          sender: conversation.wx_userid,
          receiver: 'admin001',
          timestamp: Date.now(),
          type: 'TEXT',
          isSelf: false,
          status: 'sent',
          avatar: conversation.avatar,
          send_time: new Date().toLocaleString('zh-CN'),
          workcode: 'admin001',
          wx_userid: conversation.wx_userid,
          wx_corp_id: 'corp_001'
        };
        
        await messageModel.addMessage(replyMessage);
        
        // 通过 WebSocket 推送回复消息
        wsManager.sendNewMessage(conv_id, replyMessage);
        
        // 更新会话的最后消息
        await conversationModel.updateConversation(conv_id, {
          last_msg: replyMessage.content,
          last_time: replyMessage.send_time,
          unread_count: (conversation.unread_count || 0) + 1
        });
        
      }, 3000);
      
    }, 500);
    
  } catch (error) {
    console.error('发送消息失败:', error);
    res.status(500).json({
      code: 500,
      message: '发送消息失败',
      data: null
    });
  }
});

// 发送多媒体消息接口（图片、文件等）
router.post('/message/send/media', async (req, res) => {
  try {
    const { conv_id, media_url, media_name, msg_type = 'IMAGE', local_id } = req.body;
    
    console.log('发送媒体消息请求:', { conv_id, media_url, media_name, msg_type, local_id });
    
    if (!conv_id || !media_url) {
      return res.status(400).json({
        code: 400,
        message: '会话ID和媒体URL不能为空',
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
    
    let content = '';
    switch (msg_type) {
      case 'IMAGE':
        content = `[图片] ${media_name || '图片消息'}`;
        break;
      case 'VIDEO':
        content = `[视频] ${media_name || '视频消息'}`;
        break;
      case 'VOICE':
        content = `[语音] ${media_name || '语音消息'}`;
        break;
      case 'FILE':
        content = `[文件] ${media_name || '文件消息'}`;
        break;
      default:
        content = `[媒体] ${media_name || '媒体消息'}`;
    }
    
    const messageData = {
      msgid: uuidv4(),
      id: local_id || Date.now().toString(),
      conv_id: conv_id,
      content: content,
      sender: 'admin001',
      receiver: conversation.wx_userid,
      timestamp: Date.now(),
      type: msg_type,
      isSelf: true,
      status: 'sending',
      avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
      send_time: new Date().toLocaleString('zh-CN'),
      workcode: 'admin001',
      wx_userid: conversation.wx_userid,
      wx_corp_id: 'corp_001',
      local_id: local_id,
      media_info: {
        url: media_url,
        name: media_name,
        type: msg_type
      }
    };
    
    const savedMessage = await messageModel.addMessage(messageData);
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        msgid: savedMessage.msgid,
        local_id: local_id,
        status: 'sent',
        send_time: savedMessage.send_time
      }
    };
    
    res.json(response);
    
    // 异步处理
    setTimeout(async () => {
      await messageModel.updateMessageStatus(savedMessage.msgid, 'sent');
      
      // 更新会话
      await conversationModel.updateConversation(conv_id, {
        last_msg: content,
        last_time: savedMessage.send_time
      });
      
      // 发送消息回执
      wsManager.sendMessageReceipt(conv_id, savedMessage.msgid, local_id);
      
    }, 500);
    
  } catch (error) {
    console.error('发送媒体消息失败:', error);
    res.status(500).json({
      code: 500,
      message: '发送媒体消息失败',
      data: null
    });
  }
});

// 撤回消息接口
router.post('/message/revoke', async (req, res) => {
  try {
    const { msgid } = req.body;
    
    console.log('撤回消息请求:', { msgid });
    
    if (!msgid) {
      return res.status(400).json({
        code: 400,
        message: '消息ID不能为空',
        data: null
      });
    }
    
    const messages = await messageModel.getMessages();
    const messageIndex = messages.findIndex(msg => msg.msgid === msgid);
    
    if (messageIndex === -1) {
      return res.status(404).json({
        code: 404,
        message: '消息不存在',
        data: null
      });
    }
    
    // 更新消息内容为已撤回
    messages[messageIndex].content = '消息已撤回';
    messages[messageIndex].status = 'revoked';
    messages[messageIndex].type = 'TEXT';
    
    await messageModel.updateMessageStatus(msgid, 'revoked');
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        msgid: msgid,
        status: 'revoked'
      }
    };
    
    res.json(response);
    
    // 通过 WebSocket 推送撤回消息
    wsManager.sendRevokeMessage(messages[messageIndex].conv_id, msgid);
    
  } catch (error) {
    console.error('撤回消息失败:', error);
    res.status(500).json({
      code: 500,
      message: '撤回消息失败',
      data: null
    });
  }
});

export default router;