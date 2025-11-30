let wss;

function setWebSocketServer(webSocketServer) {
  wss = webSocketServer;
}

function broadcast(message) {
  if (!wss) {
    console.log('WebSocket server not initialized');
    return;
  }

  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(JSON.stringify(message));
    }
  });
}

module.exports = { setWebSocketServer, broadcast };
