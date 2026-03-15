const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = require('./src/app');
const connectDB = require('./src/db/db');
const fileModel = require('./src/models/file.model');
const { UPLOADS_DIR } = require('./config');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true
    }
});

app.set('io', io);
const activeRooms = {};

// 🔥 NAYA FUNCTION: Room Delete karne ka main logic
const deleteRoomFiles = async (roomId) => {
    try {
        console.log(`[CLEANUP] Starting cleanup for Room: ${roomId}`);
        const filesToDelete = await fileModel.find({ roomId: roomId });

        for (const file of filesToDelete) {
            const filePath = path.join(UPLOADS_DIR, file.filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log(`[DELETED] File removed from disk: ${file.filename}`);
            }
        }

        await fileModel.deleteMany({ roomId: roomId });
        delete activeRooms[roomId];
        console.log(`[SUCCESS] Room ${roomId} fully completely cleared!`);
    } catch (err) {
        console.error(`[ERROR] Room cleanup failed for ${roomId}:`, err);
    }
};

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('create-room', () => {
        const roomId = Math.floor(1000 + Math.random() * 9000).toString();
        activeRooms[roomId] = { users: 1 };
        socket.join(roomId);
        socket.roomId = roomId; // Room Id save kar li

        socket.emit('room-created', roomId);
        console.log(`[ROOM CREATED] ID: ${roomId}`);
    });

    socket.on('join-room', (roomId) => {
        if (activeRooms[roomId]) {
            activeRooms[roomId].users += 1;
            socket.join(roomId);
            socket.roomId = roomId; // Room Id save kar li

            socket.emit('room-joined', { id: roomId, usersCount: activeRooms[roomId].users });
            socket.to(roomId).emit('user-joined', activeRooms[roomId].users);
            console.log(`[USER JOINED] Room: ${roomId} | Total Users: ${activeRooms[roomId].users}`);
        } else {
            socket.emit('error', 'Room not found or expired!');
        }
    });

    // Handle Leave/Disconnect properly
    const handleLeave = async () => {
        const roomId = socket.roomId; // Hamesha available rahega kyunki socket object par hai

        if (roomId && activeRooms[roomId]) {
            activeRooms[roomId].users -= 1;
            console.log(`[USER LEFT] Room: ${roomId} | Remaining Users: ${activeRooms[roomId].users}`);

            // Dusre logo ko batao
            io.to(roomId).emit('user-left', activeRooms[roomId].users);

            // AUTO DELETE LOGIC
            if (activeRooms[roomId].users <= 0) {
                await deleteRoomFiles(roomId);
            }
        }
    };

    socket.on('leave-room', async () => {
        await handleLeave();
        socket.leave(socket.roomId);
        socket.roomId = null; // Reset kar diya
    });

    // 🔥 JAB USER REFRESH YA TAB CLOSE KAREGA
    socket.on('disconnect', async () => {
        console.log(`[DISCONNECT] Socket disconnected: ${socket.id}`);
        await handleLeave();
    });
});

// 🔥 NAYA FUNCTION: Server start hone par purana kachra saaf karo (Ghost Files)
const clearAllUploadsOnBoot = async () => {
    try {
        console.log("--- Boot Sequence: Cleaning up old files ---");
        // 1. Delete from DB
        await fileModel.deleteMany({});
        // 2. Clear Uploads Folder
        if (fs.existsSync(UPLOADS_DIR)) {
            const files = fs.readdirSync(UPLOADS_DIR);
            for (const file of files) {
                const filePath = path.join(UPLOADS_DIR, file);
                if (fs.lstatSync(filePath).isFile() && file !== '.gitkeep') {
                    fs.unlinkSync(filePath);
                }
            }
        }
        console.log("--- Boot Sequence: Cleanup Complete! ---");
    } catch (err) {
        console.error("Boot Cleanup Error:", err);
    }
};

server.listen(PORT, async () => {
    await connectDB();
    await clearAllUploadsOnBoot(); // Server start hote hi chalega
    console.log(`Server running on the port : ${PORT}`);
});