// API路由定义
const express = require('express');
const router = express.Router();
const mockData = require('../mock/mockData');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

// 登录信息相关接口
router.get('/zhuque/api/common/login/info', async (req, res) => {
  try {
    // 模拟返回用户信息
    const userInfo = {
      data: {
        corp_list: [
          {
            wx_corp_id: 'wx_corp_id_123456',
            corp_name: '测试企业',
            user_list: [
              {
                staff_workcode: '224596',
                name: '客服小明'
              }
            ]
          }
        ],
        user_info: {
          staff_workcode: '224596',
          name: '客服小明',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=customer1'
        }
      }
    };
    successResponse(res, userInfo.data);
  } catch (error) {
    errorResponse(res, '获取登录信息失败');
  }
});

// 登录状态检查
router.get('/zhuque/api/common/login/status', async (req, res) => {
  try {
    // 模拟已登录状态
    successResponse(res, { is_login: true });
  } catch (error) {
    errorResponse(res, '检查登录状态失败');
  }
});

// 获取会话列表
router.post('/zhuque/api/conversation/list', async (req, res) => {
  try {
    const { page = 1, page_size = 20 } = req.body;
    const conversations = mockData.getConversations();
    
    // 分页处理
    const start = (page - 1) * page_size;
    const end = start + page_size;
    const paginatedList = conversations.slice(start, end);
    
    paginatedResponse(res, paginatedList, page, page_size, conversations.length);
  } catch (error) {
    console.error('获取会话列表失败:', error);
    errorResponse(res, '获取会话列表失败');
  }
});

// 设置当前会话
router.post('/zhuque/api/conversation/current/set', async (req, res) => {
  try {
    const { conv_id } = req.body;
    // 这里可以记录当前会话，但由于是无状态服务，暂时不做处理
    successResponse(res, { conv_id });
  } catch (error) {
    errorResponse(res, '设置当前会话失败');
  }
});

// 获取消息列表
router.post('/zhuque/api/message/list', async (req, res) => {
  try {
    const { conv_id, page = 1, page_size = 50 } = req.body;
    const messages = mockData.getMessages(conv_id);
    
    // 按时间倒序排列（最新的在前面）
    messages.sort((a, b) => b.timestamp - a.timestamp);
    
    // 分页处理
    const start = (page - 1) * page_size;
    const end = start + page_size;
    const paginatedList = messages.slice(start, end);
    
    paginatedResponse(res, paginatedList, page, page_size, messages.length);
  } catch (error) {
    console.error('获取消息列表失败:', error);
    errorResponse(res, '获取消息列表失败');
  }
});

// 标记消息已读
router.post('/zhuque/api/message/read', async (req, res) => {
  try {
    const { conv_id } = req.body;
    // 更新会话的已读状态
    mockData.updateConversation(conv_id, { is_read: '1' });
    successResponse(res);
  } catch (error) {
    errorResponse(res, '标记消息已读失败');
  }
});

// OSS上传模拟接口
router.post('/zhuque/api/oss/policy', async (req, res) => {
  try {
    const { file_type } = req.body;
    // 模拟返回OSS上传信息
    const response = {
      accessid: 'mock_accessid',
      policy: 'mock_policy',
      signature: 'mock_signature',
      dir: 'chat_files/',
      host: 'https://mock-oss.example.com',
      expire: Date.now() + 3600000
    };
    successResponse(res, response);
  } catch (error) {
    errorResponse(res, '获取OSS上传信息失败');
  }
});

// 模拟OSS文件上传后的回调
router.post('/zhuque/api/oss/callback', async (req, res) => {
  try {
    const { file_type } = req.body;
    // 根据文件类型返回不同的URL
    let url = '';
    if (file_type.includes('image')) {
      url = `https://mock-oss.example.com/images/${Date.now()}.jpg`;
    } else if (file_type.includes('video')) {
      url = `https://mock-oss.example.com/videos/${Date.now()}.mp4`;
    } else {
      url = `https://mock-oss.example.com/files/${Date.now()}.pdf`;
    }
    
    successResponse(res, { url, file_type });
  } catch (error) {
    errorResponse(res, 'OSS回调处理失败');
  }
});

// 创建新会话
router.post('/zhuque/api/conversation/create', async (req, res) => {
  try {
    const { wx_userid, wx_ext_userid, wx_user_name } = req.body;
    
    // 创建新会话（实际应添加到mock数据中）
    const newConversation = {
      staff_workcode: '224596',
      user_id: Date.now(),
      id: Date.now(),
      wx_userid,
      wx_ext_userid,
      wx_user_name,
      chat_name: wx_user_name,
      wx_ext_name: '企业微信用户',
      is_read: '0',
      status: 'active',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`,
      last_msg: '',
      last_time: new Date().toISOString(),
      wx_corp_id: 'wx_corp_id_123456'
    };
    
    // 这里应该调用mockData的方法来添加会话
    // 暂时直接返回成功
    successResponse(res, newConversation);
  } catch (error) {
    errorResponse(res, '创建会话失败');
  }
});

module.exports = router;