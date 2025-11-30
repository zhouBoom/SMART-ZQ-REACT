const WebSocket = require('ws');
const { readMockData, writeMockData } = require('./utils/fileUtils');
const { setWebSocketServer, broadcast } = require('./utils/broadcast');

function setupWebSocket(server) {
  const wss = new WebSocket.Server({ server, path: '/zhuque/websocket/ws' });
  setWebSocketServer(wss);

  wss.on('connection', (ws) => {
    console.log('New WebSocket connection');

    ws.on('message', async (message) => {
      try {
        const parsedMessage = JSON.parse(message);
        console.log('Received WebSocket message:', parsedMessage);

        switch (parsedMessage.action) {
          case 'send_msg':
            // Handle message sending via WebSocket
            const { conv_id, sender, content } = parsedMessage.data;
            const mockData = await readMockData();
            const user = mockData.users.find(u => u.id === parseInt(sender));

            if (!user) {
              ws.send(JSON.stringify({
                action: 'update_msg',
                data: {
                  tmp_id: parsedMessage.data.tmp_id,
                  msgid: null,
                  errcode: 400,
                  errmsg: '发送者不存在'
                }
              }));
              return;
            }

            // 生成新消息ID
            const newMessageId = mockData.messages.length > 0 ? Math.max(...mockData.messages.map(m => m.id)) + 1 : 1;

            // 创建新消息
            const newMessage = {
              id: newMessageId,
              conv_id: conv_id,
              sender_id: parseInt(sender),
              sender_info: {
                name: user.name,
                avatar: user.avatar
              },
              content: content,
              timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
              type: 'TEXT',
              status: 'sent'
            };

            // 添加到消息列表
            mockData.messages.push(newMessage);

            // 更新会话的最后一条消息
            const conversation = mockData.conversations.find(c => c.id === conv_id);
            if (conversation) {
              conversation.last_msg = content.text.content;
              conversation.last_time = newMessage.timestamp;
              conversation.is_read = '1'; // 标记为已读
            }

            // 保存到文件
            await writeMockData(mockData);

            // 发送消息成功回执
            ws.send(JSON.stringify({
              action: 'update_msg',
              data: {
                tmp_id: parsedMessage.data.tmp_id,
                msgid: newMessageId,
                errcode: 0,
                errmsg: 'success'
              }
            }));

            // 广播新消息给所有连接的客户端
            broadcast({
              action: 'recv_msg',
              data: {
                conv_id: conv_id,
                messages: [newMessage]
              }
            });
            break;

          case 'ping':
            ws.send(JSON.stringify({
              action: 'pong',
              data: {}
            }));
            break;

          default:
            console.log('Unknown WebSocket action:', parsedMessage.action);
        }
      } catch (error) {
        console.error('WebSocket message processing error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  console.log('WebSocket server started');
}

module.exports = { setupWebSocket, broadcast };
