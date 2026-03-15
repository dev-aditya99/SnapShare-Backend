# 🛡️ SnapShare - Backend

This is the backend service for SnapShare, a secure and real-time P2P file-sharing application. It manages WebSocket connections for isolated sharing rooms, handles multipart file uploads, and ensures strict data privacy by automatically deleting files from both the database and local storage as soon as a room becomes empty.

## ✨ Core Features

- **WebSocket Room Management:** Handles real-time events for creating, joining, and leaving rooms.
- **Auto-Cleanup (Zero-Trace):** Automatically deletes all files (from MongoDB and Disk) when all users leave a room.
- **Boot Sequence Cleanup:** Clears "ghost files" and resets the database every time the server restarts to prevent storage leaks.
- **Chunk Uploads:** Efficient file parsing and handling using Multer.
- **Room Isolation:** Files uploaded to one room are completely invisible and inaccessible to others.

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Real-Time Communication:** Socket.io
- **Database:** MongoDB & Mongoose
- **File Handling:** Multer & native `fs` module
- **Security:** CORS enabled

## ⚙️ Local Setup & Installation

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```
