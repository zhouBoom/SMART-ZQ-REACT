import express from 'express';
import { userModel } from '../utils/mockData.js';

const router = express.Router();

// 获取登录信息接口
router.get('/common/login/info', async (req, res) => {
  try {
    // 返回固定的登录信息，忽略 OSS 鉴权
    const loginInfo = {
      code: 200,
      message: 'success',
      data: {
        workcode: 'admin001',
        name: '管理员',
        avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
        corp_id: 'corp_001',
        department: '技术部',
        position: '管理员',
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3b3JrY29kZSI6ImFkbWluMDAxIiwiZXhwIjoxNzM1NjgwMDAwfQ.mock_token'
      }
    };
    
    res.json(loginInfo);
  } catch (error) {
    console.error('获取登录信息失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取登录信息失败',
      data: null
    });
  }
});

// 获取登录状态接口
router.get('/common/login/status', async (req, res) => {
  try {
    const loginStatus = {
      code: 200,
      message: 'success',
      data: {
        is_login: true,
        workcode: 'admin001',
        name: '管理员',
        avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif'
      }
    };
    
    res.json(loginStatus);
  } catch (error) {
    console.error('获取登录状态失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取登录状态失败',
      data: null
    });
  }
});

// 模拟登录接口（如果需要）
router.post('/common/login', async (req, res) => {
  try {
    const { workcode, password } = req.body;
    
    // 验证用户（这里简化处理，直接返回成功）
    if (workcode === 'admin001') {
      const loginResult = {
        code: 200,
        message: '登录成功',
        data: {
          workcode: 'admin001',
          name: '管理员',
          avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3b3JrY29kZSI6ImFkbWluMDAxIiwiZXhwIjoxNzM1NjgwMDAwfQ.mock_token'
        }
      };
      
      res.json(loginResult);
    } else {
      res.status(401).json({
        code: 401,
        message: '用户名或密码错误',
        data: null
      });
    }
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({
      code: 500,
      message: '登录失败',
      data: null
    });
  }
});

export default router;