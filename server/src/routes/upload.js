const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|mp4|mp3/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'));
    }
  }
});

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
    if (token !== "fixed_token_123456789") {
      return res.json({
        stat: 0,
        msg: "无效token",
        code: 401,
        data: null
      });
    }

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

router.post('/image', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        stat: 0,
        msg: "未上传文件",
        code: 400,
        data: null
      });
    }

    const fileUrl = `http://localhost:5174/uploads/${req.file.filename}`;
    const fileType = req.file.mimetype.startsWith('image/') ? 'image' : 'file';
    
    res.json({
      stat: 1,
      msg: "上传成功",
      code: 200,
      data: {
        url: fileUrl,
        fileType: fileType,
        filename: req.file.originalname,
        size: req.file.size,
        uploadTime: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('图片上传失败:', error);
    res.json({
      stat: 0,
      msg: "上传失败",
      code: 500,
      data: null
    });
  }
});

router.post('/file', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        stat: 0,
        msg: "未上传文件",
        code: 400,
        data: null
      });
    }

    const fileUrl = `http://localhost:5174/uploads/${req.file.filename}`;
    let fileType = 'file';
    
    if (req.file.mimetype.startsWith('image/')) {
      fileType = 'image';
    } else if (req.file.mimetype.startsWith('video/')) {
      fileType = 'video';
    } else if (req.file.mimetype.startsWith('audio/')) {
      fileType = 'audio';
    }
    
    res.json({
      stat: 1,
      msg: "上传成功",
      code: 200,
      data: {
        url: fileUrl,
        fileType: fileType,
        filename: req.file.originalname,
        size: req.file.size,
        uploadTime: new Date().toISOString(),
        mimeType: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('文件上传失败:', error);
    res.json({
      stat: 0,
      msg: "上传失败",
      code: 500,
      data: null
    });
  }
});

router.post('/oss', authenticateToken, (req, res) => {
  try {
    const { filename, fileSize, mimeType } = req.body;
    
    if (!filename) {
      return res.json({
        stat: 0,
        msg: "文件名不能为空",
        code: 400,
        data: null
      });
    }

    const fileId = uuidv4();
    const fileUrl = `https://mock-oss.example.com/files/${fileId}/${filename}`;
    
    let fileType = 'file';
    if (mimeType && mimeType.startsWith('image/')) {
      fileType = 'image';
    } else if (mimeType && mimeType.startsWith('video/')) {
      fileType = 'video';
    } else if (mimeType && mimeType.startsWith('audio/')) {
      fileType = 'audio';
    }
    
    res.json({
      stat: 1,
      msg: "获取上传凭证成功",
      code: 200,
      data: {
        url: fileUrl,
        fileType: fileType,
        fileId: fileId,
        uploadUrl: `https://mock-oss-upload.example.com/upload/${fileId}`,
        headers: {
          'Authorization': 'Bearer mock-oss-token',
          'Content-Type': mimeType || 'application/octet-stream'
        },
        uploadTime: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('获取OSS上传凭证失败:', error);
    res.json({
      stat: 0,
      msg: "获取上传凭证失败",
      code: 500,
      data: null
    });
  }
});

module.exports = router;