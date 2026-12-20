const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const PORT = Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT || process.env.APPSAIL_PORT || 9000);
const JWT_SECRET = process.env.JWT_SECRET || 'dev_catalyst_jwt_secret_change_in_prod';
const GRACE_SECONDS = 45;

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'appsail-games', timestamp: new Date().toISOString() });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
  },
});

// In-memory room state per game_session_id
const rooms = new Map();
const disconnectTimers = new Map();

function getOrCreateRoom(sessionId, schoolId) {
  if (!rooms.has(sessionId)) {
    rooms.set(sessionId, {
      sessionId,
      schoolId,
      connectionState: 'CONNECTED',
      reconnectSecondsLeft: GRACE_SECONDS,
      scoreA: 0,
      scoreB: 0,
      lastEvent: 'Connected to AppSail WebSocket room',
      players: new Map(),
      status: 'WAITING',
    });
  }
  return rooms.get(sessionId);
}

function serializeRoom(room) {
  return {
    sessionId: room.sessionId,
    connectionState: room.connectionState,
    reconnectSecondsLeft: room.reconnectSecondsLeft,
    scoreA: room.scoreA,
    scoreB: room.scoreB,
    lastEvent: room.lastEvent,
    onlinePlayers: room.players.size,
    status: room.status,
  };
}

// JWT Socket Auth Middleware
io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
  if (!token) {
    return next(new Error('UNAUTHORIZED: Missing JWT'));
  }
  try {
    socket.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return next(new Error('UNAUTHORIZED: Invalid JWT'));
  }
});

io.on('connection', (socket) => {
  const { user_id, school_id, display_name } = socket.user;

  socket.on('join_room', ({ sessionId, side = 'A' }) => {
    if (!sessionId) return;
    const roomKey = `${school_id}:${sessionId}`;
    const room = getOrCreateRoom(sessionId, school_id);

    // Cancel any active disconnect grace timer for this user
    const timerKey = `${roomKey}:${user_id}`;
    if (disconnectTimers.has(timerKey)) {
      clearInterval(disconnectTimers.get(timerKey));
      disconnectTimers.delete(timerKey);
      room.connectionState = 'CONNECTED';
      room.reconnectSecondsLeft = GRACE_SECONDS;
      room.lastEvent = `${display_name} reconnected seamlessly`;
    }

    room.players.set(user_id, { socketId: socket.id, side, display_name });
    socket.join(roomKey);
    socket.data.roomKey = roomKey;
    socket.data.sessionId = sessionId;

    io.to(roomKey).emit('state_update', serializeRoom(room));
  });

  socket.on('game_start', ({ sessionId }) => {
    const roomKey = `${school_id}:${sessionId}`;
    const room = rooms.get(sessionId);
    if (!room || room.schoolId !== school_id) return;

    room.status = 'LIVE';
    room.lastEvent = 'Match started!';
    io.to(roomKey).emit('game_start', serializeRoom(room));
    io.to(roomKey).emit('state_update', serializeRoom(room));
  });

  socket.on('submit_answer', ({ sessionId, side = 'A', delta = 0, label = 'Answer submitted' }) => {
    const roomKey = `${school_id}:${sessionId}`;
    const room = rooms.get(sessionId);
    if (!room || room.schoolId !== school_id) return;

    if (side === 'A') room.scoreA += Number(delta);
    else room.scoreB += Number(delta);
    room.lastEvent = label;

    io.to(roomKey).emit('state_update', serializeRoom(room));
  });

  socket.on('game_over', ({ sessionId }) => {
    const roomKey = `${school_id}:${sessionId}`;
    const room = rooms.get(sessionId);
    if (!room || room.schoolId !== school_id) return;

    room.status = 'COMPLETED';
    room.lastEvent = 'Match completed!';
    io.to(roomKey).emit('game_over', serializeRoom(room));
  });

  socket.on('disconnect', () => {
    const { roomKey, sessionId } = socket.data || {};
    if (!roomKey || !sessionId) return;
    const room = rooms.get(sessionId);
    if (!room) return;

    room.players.delete(user_id);
    room.connectionState = 'RECONNECTING';
    room.reconnectSecondsLeft = GRACE_SECONDS;
    room.lastEvent = `${display_name} disconnected — ${GRACE_SECONDS}s grace window active`;
    io.to(roomKey).emit('state_update', serializeRoom(room));

    const timerKey = `${roomKey}:${user_id}`;
    const interval = setInterval(() => {
      if (room.connectionState !== 'RECONNECTING') {
        clearInterval(interval);
        disconnectTimers.delete(timerKey);
        return;
      }
      room.reconnectSecondsLeft -= 1;
      if (room.reconnectSecondsLeft <= 0) {
        room.connectionState = 'DISCONNECTED';
        room.lastEvent = 'Grace window expired';
        clearInterval(interval);
        disconnectTimers.delete(timerKey);
      }
      io.to(roomKey).emit('state_update', serializeRoom(room));
    }, 1000);
    disconnectTimers.set(timerKey, interval);
  });
});

server.listen(PORT, () => {
  console.log(`[appsail-games] Socket.io server listening on port ${PORT}`);
});
