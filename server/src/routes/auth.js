const express = require('express');
const router = express.Router();
const dataStorage = require('../utils/dataStorage');

router.get('/login/info', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.json({
        stat: 0,
        msg: "未登录",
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

    res.json({
      stat: 1,
      msg: "获取用户信息成功",
      code: 200,
      data: {
        user_id: user.user_id,
        staff_workcode: user.staff_workcode,
        wx_user_name: user.wx_user_name,
        avatar: user.avatar,
        token: user.token
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.json({
      stat: 0,
      msg: "获取用户信息失败",
      code: 500,
      data: null
    });
  }
});

router.get('/login/status', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.json({
        stat: 0,
        msg: "未登录",
        code: 401,
        data: { isLogin: false }
      });
    }

    const token = authHeader.substring(7);
    const user = await dataStorage.getUserByToken(token);
    
    if (!user) {
      return res.json({
        stat: 0,
        msg: "无效token",
        code: 401,
        data: { isLogin: false }
      });
    }

    res.json({
      stat: 1,
      msg: "已登录",
      code: 200,
      data: { 
        isLogin: true,
        user: {
          user_id: user.user_id,
          staff_workcode: user.staff_workcode,
          wx_user_name: user.wx_user_name,
          avatar: user.avatar
        }
      }
    });
  } catch (error) {
    console.error('检查登录状态失败:', error);
    res.json({
      stat: 0,
      msg: "检查登录状态失败",
      code: 500,
      data: { isLogin: false }
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const users = await dataStorage.getUsers();
    const user = users.find(u => u.staff_workcode === username);
    
    if (!user) {
      return res.json({
        stat: 0,
        msg: "用户不存在",
        code: 404,
        data: null
      });
    }

    res.json({
      stat: 1,
      msg: "登录成功",
      code: 200,
      data: {
        token: user.token,
        user: {
          user_id: user.user_id,
          staff_workcode: user.staff_workcode,
          wx_user_name: user.wx_user_name,
          avatar: user.avatar
        }
      }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.json({
      stat: 0,
      msg: "登录失败",
      code: 500,
      data: null
    });
  }
});

module.exports = router;