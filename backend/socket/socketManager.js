/**
 * socketManager.js
 *
 * Maintains the Socket.io instance and a userId → socketId map
 * so any controller can emit to a specific logged-in user.
 *
 * Usage in controllers:
 *   const { getIO } = require('../socket/socketManager');
 *   getIO().to(socketId).emit('event_name', payload);
 */

let io;

// userId (string) → socketId (string)
const userSocketMap = {};

const init = (httpServer) => {
    const { Server } = require('socket.io');
    io = new Server(httpServer, {
        cors: {
            origin: ['http://localhost:5173', 'http://localhost:5174'],
            methods: ['GET', 'POST'],
        },
    });

    io.on('connection', (socket) => {
        console.log(`[Socket] Client connected: ${socket.id}`);

        // Frontend sends userId after connecting so we can map it
        socket.on('register_user', (userId) => {
            if (userId) {
                userSocketMap[userId] = socket.id;
                console.log(`[Socket] User ${userId} registered on socket ${socket.id}`);
            }
        });

        socket.on('disconnect', () => {
            // Remove from map on disconnect
            for (const [uid, sid] of Object.entries(userSocketMap)) {
                if (sid === socket.id) {
                    delete userSocketMap[uid];
                    console.log(`[Socket] User ${uid} disconnected`);
                    break;
                }
            }
        });
    });

    return io;
};

const getIO = () => {
    if (!io) throw new Error('Socket.io not initialised');
    return io;
};

const getSocketIdForUser = (userId) => userSocketMap[userId?.toString()];

module.exports = { init, getIO, getSocketIdForUser };
