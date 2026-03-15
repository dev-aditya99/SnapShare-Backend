const path = require("path");
const { UPLOADS_DIR } = require("../../config");
const fileModel = require("../models/file.model");
const { uploadFile } = require("../services/uploadFile");

// share file 
async function shareFile(req, res) {
    try {
        const file = req.file;
        const { roomId } = req.params; // Route se roomId nikala

        if (!file) {
            return res.status(404).json({ message: "File not found!" })
        }
        if (!roomId) {
            return res.status(400).json({ message: "Room ID is required!" })
        }

        // PURANA DELETE LOOP HATA DIYA HAI YAHA SE

        const response = await uploadFile(file);

        if (!response) {
            return res.status(400).json({ message: "Unable to upload your file!" })
        }

        // DB me roomId ke sath save karo
        const fileDoc = new fileModel({
            filename: response.uniqueName,
            originalname: response.originalName,
            mimetype: response.mimeType,
            size: response.size,
            roomId: roomId
        });

        await fileDoc.save();

        const sharedFile = {
            ...fileDoc.toObject(),
            filepath: process.env.SERVER_PATH + "/uploads/" + fileDoc.filename
        };

        // SOCKET EMIT: Jaise hi file upload ho, uss room ke logo ko bhej do
        const io = req.app.get('io'); // Server.js se io instance get kiya
        if (io) {
            io.to(roomId).emit('new-file-received', sharedFile);
        }

        res.status(200).json({ message: 'File uploaded successfully', file: sharedFile });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
}

// get file (Agar reload pe purani files chahiye uss room ki)
async function getFile(req, res) {
    try {
        const { roomId } = req.params;
        // Uss specific room ki saari files nikal li
        const files = await fileModel.find({ roomId: roomId }).sort({ createdAt: -1 });

        const sharedFiles = files.map(file => ({
            ...file.toObject(),
            filepath: process.env.SERVER_PATH + "/uploads/" + file.filename
        }));

        res.status(200).json({ message: "Files Found", files: sharedFiles })
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
}

module.exports = { shareFile, getFile }