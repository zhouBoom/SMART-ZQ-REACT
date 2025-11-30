import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { uploadModel } from '../utils/mockData.js';

const router = express.Router();

// 配置 multer 存储
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'server', 'uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}_${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB 限制
  },
  fileFilter: (req, file, cb) => {
    // 允许的文件类型
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/avi',
      'audio/mpeg',
      'audio/wav',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'), false);
    }
  }
});

// 获取文件类型
function getFileType(mimetype, filename) {
  if (mimetype.startsWith('image/')) return 'IMAGE';
  if (mimetype.startsWith('video/')) return 'VIDEO';
  if (mimetype.startsWith('audio/')) return 'VOICE';
  if (mimetype.includes('pdf') || mimetype.includes('word')) return 'FILE';
  return 'FILE';
}

// 获取文件扩展名
function getFileExtension(filename) {
  return path.extname(filename).toLowerCase();
}

// 生成模拟的OSS URL
function generateOSSUrl(filename, fileType) {
  const baseUrl = 'https://mock-oss.example.com';
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  
  return `${baseUrl}/uploads/${fileType.toLowerCase()}/${timestamp}_${randomStr}_${filename}`;
}

// 单文件上传接口
router.post('/upload/single', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        code: 400,
        message: '请选择要上传的文件',
        data: null
      });
    }
    
    const { originalname, mimetype, size, filename } = req.file;
    const fileType = getFileType(mimetype, originalname);
    const fileExtension = getFileExtension(originalname);
    const ossUrl = generateOSSUrl(filename, fileType);
    
    // 保存上传记录到 mock 数据
    const uploadData = {
      id: uuidv4(),
      filename: originalname,
      file_type: fileType,
      mimetype: mimetype,
      size: size,
      local_path: req.file.path,
      oss_url: ossUrl,
      upload_time: new Date().toLocaleString('zh-CN'),
      timestamp: Date.now()
    };
    
    await uploadModel.addUpload(uploadData);
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        url: ossUrl,
        filename: originalname,
        file_type: fileType,
        file_extension: fileExtension,
        size: size,
        upload_id: uploadData.id
      }
    };
    
    console.log('文件上传成功:', {
      filename: originalname,
      type: fileType,
      size: `${(size / 1024).toFixed(2)}KB`,
      url: ossUrl
    });
    
    res.json(response);
    
  } catch (error) {
    console.error('文件上传失败:', error);
    res.status(500).json({
      code: 500,
      message: '文件上传失败',
      data: null
    });
  }
});

// 多文件上传接口
router.post('/upload/multiple', upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '请选择要上传的文件',
        data: null
      });
    }
    
    const uploadResults = [];
    
    for (const file of req.files) {
      const { originalname, mimetype, size, filename } = file;
      const fileType = getFileType(mimetype, originalname);
      const fileExtension = getFileExtension(originalname);
      const ossUrl = generateOSSUrl(filename, fileType);
      
      const uploadData = {
        id: uuidv4(),
        filename: originalname,
        file_type: fileType,
        mimetype: mimetype,
        size: size,
        local_path: file.path,
        oss_url: ossUrl,
        upload_time: new Date().toLocaleString('zh-CN'),
        timestamp: Date.now()
      };
      
      await uploadModel.addUpload(uploadData);
      
      uploadResults.push({
        url: ossUrl,
        filename: originalname,
        file_type: fileType,
        file_extension: fileExtension,
        size: size,
        upload_id: uploadData.id
      });
    }
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        files: uploadResults,
        total: uploadResults.length
      }
    };
    
    console.log(`批量上传成功: ${uploadResults.length} 个文件`);
    res.json(response);
    
  } catch (error) {
    console.error('批量文件上传失败:', error);
    res.status(500).json({
      code: 500,
      message: '批量文件上传失败',
      data: null
    });
  }
});

// 获取上传历史接口
router.get('/upload/history', async (req, res) => {
  try {
    const { page = 1, page_size = 20, file_type } = req.query;
    
    let uploads = await uploadModel.getUploads();
    
    // 按文件类型筛选
    if (file_type) {
      uploads = uploads.filter(upload => upload.file_type === file_type.toUpperCase());
    }
    
    // 按时间倒序排列
    uploads.sort((a, b) => b.timestamp - a.timestamp);
    
    // 分页
    const startIndex = (page - 1) * page_size;
    const endIndex = startIndex + page_size;
    const paginatedUploads = uploads.slice(startIndex, endIndex);
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        uploads: paginatedUploads,
        total: uploads.length,
        page: parseInt(page),
        page_size: parseInt(page_size),
        has_more: endIndex < uploads.length
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('获取上传历史失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取上传历史失败',
      data: null
    });
  }
});

// 删除上传文件接口
router.delete('/upload/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const upload = await uploadModel.getUploadById(id);
    if (!upload) {
      return res.status(404).json({
        code: 404,
        message: '上传记录不存在',
        data: null
      });
    }
    
    // 删除本地文件
    try {
      await fs.unlink(upload.local_path);
    } catch (error) {
      console.warn('删除本地文件失败:', error.message);
    }
    
    // 删除上传记录
    await uploadModel.deleteUpload(id);
    
    const response = {
      code: 200,
      message: 'success',
      data: {
        id: id,
        deleted: true
      }
    };
    
    console.log('删除上传文件成功:', id);
    res.json(response);
    
  } catch (error) {
    console.error('删除上传文件失败:', error);
    res.status(500).json({
      code: 500,
      message: '删除上传文件失败',
      data: null
    });
  }
});

// 获取文件类型配置接口
router.get('/upload/config', async (req, res) => {
  try {
    const config = {
      max_file_size: 10 * 1024 * 1024, // 10MB
      allowed_types: {
        IMAGE: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
        VIDEO: ['.mp4', '.avi'],
        VOICE: ['.mp3', '.wav'],
        FILE: ['.pdf', '.doc', '.docx', '.txt']
      },
      max_files_per_request: 10
    };
    
    const response = {
      code: 200,
      message: 'success',
      data: config
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('获取上传配置失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取上传配置失败',
      data: null
    });
  }
});

// 错误处理中间件
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        code: 400,
        message: '文件大小超过限制（最大10MB）',
        data: null
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        code: 400,
        message: '文件数量超过限制（最大10个）',
        data: null
      });
    }
  }
  
  if (error.message === '不支持的文件类型') {
    return res.status(400).json({
      code: 400,
      message: '不支持的文件类型',
      data: null
    });
  }
  
  console.error('上传错误:', error);
  res.status(500).json({
    code: 500,
    message: '文件上传失败',
    data: null
  });
});

export default router;