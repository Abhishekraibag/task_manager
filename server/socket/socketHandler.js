const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Tracks online users: userId -> Set of socket ids (a user can have multiple tabs/devices)
const onlineUsers = new Map();

const socketHandler = (io) => {
  // Authenticate socket connections using the same JWT used for the REST API
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name email avatar role');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`Socket connected: ${socket.user.name} (${socket.id})`);

    // Track online status
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId).add(socket.id);

    io.emit('users:online', Array.from(onlineUsers.keys()));

    // Join a personal room so we can target notifications directly at this user
    socket.join(`user:${userId}`);

    socket.on('disconnect', () => {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) onlineUsers.delete(userId);
      }
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`Socket disconnected: ${socket.user.name}`);
    });
  });
};

module.exports = socketHandler;
