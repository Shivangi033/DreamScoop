const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      credentials: true,
    },
  });

  // Auth middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.cookie?.split('token=')[1]?.split(';')[0];

      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { role, _id } = socket.user;

    // Users join their own private room for order updates
    if (role === 'user') {
      socket.join(`user-${_id}`);
    }

    // Cafe staff join the shared cafe room for incoming orders
    if (role === 'cafe' || role === 'admin') {
      socket.join('cafe');
    }

    socket.on('disconnect', () => {
      // cleanup handled automatically by socket.io
    });
  });

  return io;
};

module.exports = initSocket;
