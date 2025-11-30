import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import http from 'http';
import fs from 'fs/promises';
import path from 'path';
import { WebSocketServer } from 'ws'; // Add raw WebSocket server

const app = express();
const server = http.createServer(app);
const io = new Server(server, { 
  cors: { 
    origin: 'http://localhost:5175',
    credentials: true
  } 
});

// Middleware
app.use(cors({ 
  origin: 'http://localhost:5175',
  credentials: true
}));
app.use(express.json());

// Mock data path
const mockDataPath = path.join(__dirname, 'mockData.json');

// Helper function to read mock data
const readMockData = async () => {
  try {
    const data = await fs.readFile(mockDataPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading mock data:', error);
    return { conversations: [], messages: [] };
  }
};

// Helper function to write mock data
const writeMockData = async (data: any) => {
  try {
    await fs.writeFile(mockDataPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing mock data:', error);
  }
};

// Login info API
app.get('/zhuque/api/common/login/info', async (req, res) => {
  // Return fixed token without OSS authentication
  res.status(200).json({
    code: 200,
    message: 'success',
    data: {
      token: 'mock_token_123456',
      userInfo: {
        id: 1,
        name: 'Mock User',
        avatar: 'https://picsum.photos/200',
        staff_workcode: 'SW001'
      },
      corp_list: [{ wx_corp_id: 'mock_corp_id_123' }]
    }
  });
});

// Login status API
app.get('/zhuque/api/common/login/status', async (req, res) => {
  res.status(200).json({
    code: 200,
    message: 'success',
    data: {
      isLogin: true,
      userInfo: {
        id: 1,
        name: 'Mock User',
        avatar: 'https://picsum.photos/200',
        staff_workcode: 'SW001'
      }
    }
  });
});

// Get conversation list API
app.post('/zhuque/api/conversation/list', async (req, res) => {
  const { page = 1, page_size = 10 } = req.body;
  const mockData = await readMockData();
  const { conversations } = mockData;

  // Calculate pagination
  const startIndex = (page - 1) * page_size;
  const endIndex = startIndex + page_size;
  const paginatedConversations = conversations.slice(startIndex, endIndex);

  res.status(200).json({
    code: 200,
    message: 'success',
    data: {
      list: paginatedConversations.map((c: any) => ({
        ...c,
        is_read: c.is_read === 'true' ? true : false
      })),
      page,
      pageSize: page_size,
      total_page: Math.ceil(conversations.length / page_size),
      total_rows: conversations.length
    }
  });
});

// Set current conversation API
app.post('/zhuque/api/conversation/current/set', async (req, res) => {
  const { conv_id } = req.body;
  const mockData = await readMockData();
  const conversation = mockData.conversations.find((c: any) => c.id === conv_id);

  if (conversation) {
    // Mark conversation as read
    conversation.is_read = 'true';
    await writeMockData(mockData);

    res.status(200).json({
      code: 200,
      message: 'success',
      data: {}
    });
  } else {
    res.status(404).json({
      code: 404,
      message: 'Conversation not found',
      data: {}
    });
  }
});

// Get conversation detail (messages) API
app.get('/zhuque/api/conversation/detail/:conv_id', async (req, res) => {
  const { conv_id } = req.params;
  const mockData = await readMockData();
  const conversation = mockData.conversations.find((c: any) => c.id === parseInt(conv_id));
  const messages = mockData.messages.filter((m: any) => m.conv_id === parseInt(conv_id));

  // Transform messages to match front-end expected format
const transformedMessages = messages.map((m: any) => ({
  id: m.id,
  msgid: m.msgid || Date.now().toString(),
  tmp_id: m.id,
  sender_id: m.sender_id,
  receiver_id: m.receiver_id,
  content: {
    text: {
      content: m.content
    }
  },
  created_at: m.created_at,
  type: m.type,
  is_read: m.is_read,
  sender_info: {
    name: conversation ? conversation.wx_user_name : '未知用户',
    avatar: conversation ? conversation.avatar : 'https://picsum.photos/200'
  },
  receiver_info: {
    name: '我',
    avatar: 'https://picsum.photos/200'
  },
  status: 'sent',
  timestamp: m.timestamp || new Date(m.created_at).getTime()
}));

  res.status(200).json({
    code: 200,
    message: 'success',
    data: {
      messages: transformedMessages,
      conversation
    }
  });
});

// Send message API
app.post('/zhuque/api/conversation/message/send', async (req, res) => {
  const { conv_id, content, type = 'text' } = req.body;
  const mockData = await readMockData();

  // Create new message
  const newMessage = {
    conv_id,
    id: mockData.messages.length + 1,
    sender_id: 1, // Current user
    content,
    created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
    type,
    is_read: false,
    msgid: Date.now().toString(),
    timestamp: Date.now()
  };

  // Add to messages
  mockData.messages.push(newMessage);

  // Update conversation last message and time
  const conversation = mockData.conversations.find((c: any) => c.id === conv_id);
  if (conversation) {
    conversation.last_msg = content;
    conversation.last_time = newMessage.created_at;
    conversation.is_read = 'true';
  }

  await writeMockData(mockData);

  // Emit message via socket
  io.emit('newMessage', newMessage);

  res.status(200).json({
    code: 200,
    message: 'success',
    data: newMessage
  });
});

// OSS upload API
app.post('/zhuque/api/common/oss/upload', async (req, res) => {
  const { file_type = 'image' } = req.body;
  const mockUrl = `https://mock-oss.com/${Date.now()}.${file_type}`;

  res.status(200).json({
    code: 200,
    message: 'success',
    data: {
      url: mockUrl,
      file_type
    }
  });
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected');

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Raw WebSocket server for /zhuque/websocket/ws endpoint
const wss = new WebSocketServer({ server, path: '/zhuque/websocket/ws' });

wss.on('connection', (ws, req) => {
  console.log('Raw WebSocket connected');
  console.log('Request URL:', req.url);
  
  // Get corp_id from query parameters
  const url = new URL(req.url || 'ws://localhost:3002', 'ws://localhost:3002');
  const corp_id = url.searchParams.get('corp_id') || 'default_corp_id';
  
  // Send login success response
  ws.send(JSON.stringify({
    action: 'login',
    data: {
      wx_corp_id: corp_id,
      wx_userid: 'mock_user_id',
      workcode: 'SW001',
      token: 'mock_token'
    }
  }));
  
  // Handle messages from client
  ws.on('message', (message) => {
    console.log('Raw WebSocket received:', message.toString());
    
    try {
      const parsedMessage = JSON.parse(message.toString());
      
      if (parsedMessage.action === 'send_msg') {
        // Handle send message
        const { conv_id, content, tmp_id } = parsedMessage.data;
        
        // Create mock response
        const response = {
          action: 'update_msg',
          data: {
            tmp_id: tmp_id,
            msgid: Date.now().toString(),
            conv_id: conv_id,
            status: 0 // 0 for success
          }
        };
        
        ws.send(JSON.stringify(response));
        
        // Broadcast to all connected clients
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
              action: 'recv_msg',
              data: {
                workcode: 'SW001',
                wx_userid: 'mock_user_id',
                wx_corp_id: req.url?.split('corp_id=')[1] || 'default_corp_id',
                conv_id: conv_id,
                conv_type: 1,
                messages: [{
                  sender: 'SW001',
                  receiver: '客服',
                  status: 0,
                  msgid: Date.now().toString(),
                  send_time: Date.now(),
                  server_id: Date.now().toString(),
                  local_id: tmp_id,
                  send_type: 0,
                  content: {
                    text: {
                      content: content
                    }
                  },
                  sender_info: {
                    name: 'Mock User',
                    avatar: 'https://picsum.photos/200'
                  }
                }]
              }
            }));
          }
        });
      } else if (parsedMessage.action === 'ping') {
        // Handle ping
        ws.send(JSON.stringify({
          action: 'pong',
          data: {}
        }));
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  });
  
  ws.on('close', () => {
    console.log('Raw WebSocket disconnected');
  });
  
  ws.on('error', (error) => {
    console.error('Raw WebSocket error:', error);
  });
});

// Start server
const PORT = 3002;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
}).on('error', (err) => {
  console.error('Server error:', err);
});