import { WebSocketServer, WebSocket } from 'ws';

let wss = null;

export function initSocketServer(server) {
  wss = new WebSocketServer({ server });

  console.log('📡 Real-Time WebSocket Engine initialized on HTTP server');

  wss.on('connection', (ws, req) => {
    ws.isAlive = true;
    ws.tenantId = 'tenant-main'; // default until subscribed
    ws.userId = null;

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (message) => {
      try {
        const payload = JSON.parse(message.toString());

        // Handle tenant room subscription
        if (payload.type === 'SUBSCRIBE' && payload.tenantId) {
          ws.tenantId = String(payload.tenantId).trim();
          ws.userId = payload.userId || 'anonymous';

          ws.send(JSON.stringify({
            type: 'SUBSCRIBED',
            tenantId: ws.tenantId,
            timestamp: new Date().toISOString(),
            message: `Successfully connected to real-time sync stream for tenant [${ws.tenantId}]`
          }));

          console.log(`[WebSocket] Client ${ws.userId} subscribed to tenant channel: ${ws.tenantId}`);
        } else if (payload.type === 'PING') {
          ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
        }
      } catch (err) {
        console.warn('[WebSocket] Invalid message received:', err.message);
      }
    });

    ws.on('close', () => {
      // client disconnected cleanly
    });

    // Send initial welcome
    ws.send(JSON.stringify({
      type: 'INIT',
      status: 'READY',
      version: '1.0.0',
      message: 'OmniTenant PM Real-Time Sync Stream'
    }));
  });

  // Heartbeat interval to detect stale/broken connections
  const interval = setInterval(() => {
    if (!wss) return;
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  return wss;
}

/**
 * Broadcast an event to all connected clients in a specific tenant organization
 * @param {string} tenantId - Tenant ID to isolate broadcast
 * @param {string} event - Event name (e.g. 'TASK_CREATED', 'TASK_UPDATED', 'PROJECT_CREATED')
 * @param {object} data - Payload data
 * @param {WebSocket} [excludeSocket] - Optional socket to exclude (e.g. original emitter)
 */
export function broadcastToTenant(tenantId, event, data, excludeSocket = null) {
  if (!wss) return;

  const message = JSON.stringify({
    type: 'BROADCAST',
    event,
    tenantId,
    data,
    timestamp: new Date().toISOString()
  });

  let count = 0;
  wss.clients.forEach((client) => {
    if (
      client.readyState === WebSocket.OPEN &&
      client.tenantId === tenantId &&
      client !== excludeSocket
    ) {
      client.send(message);
      count++;
    }
  });

  if (count > 0) {
    console.log(`[WebSocket Broadcast] Event ${event} sent to ${count} active client(s) in tenant [${tenantId}]`);
  }
}
