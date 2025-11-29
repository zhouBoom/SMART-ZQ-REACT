import express from 'express';
import http from 'http';

const app = express();
const server = http.createServer(app);

app.get('/', (req, res) => {
  res.send('Test server is working!');
});

const PORT = 3003;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Test server running on http://0.0.0.0:${PORT}`);
}).on('error', (err) => {
  console.error('Test server error:', err);
});