const express = require('express');
const router = express.Router();

// 登录接口
router.post('/login', (req, res) => {
  // 简化登录逻辑，直接返回固定的Token和用户信息
  const { username, password } = req.body;
  
  // 这里可以添加简单的验证逻辑，比如检查用户名和密码是否匹配
  if (username && password) {
    res.json({
      code: 200,
      data: {
        token: 'fake-jwt-token-123456',
        userInfo: {
          id: 1,
          username: username,
          name: '客服人员',
          avatar: 'https://via.placeholder.com/40'
        }
      },
      message: '登录成功'
    });
  } else {
    res.status(400).json({
      code: 400,
      message: '用户名或密码不能为空'
    });
  }
});

module.exports = router;