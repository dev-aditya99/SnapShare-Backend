// file.route.js
const express = require("express");
const { shareFile, getFile } = require("../controllers/file.controller");
const multer = require("multer");

const fileRouter = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 100 * 1024 * 1024 } // 100 MB limit
});

// Yaha /share/:roomId kar diya hai
fileRouter.post('/share/:roomId', (req, res) => {
    upload.single('file')(req, res, function (err) {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ error: 'File too large! Max 100MB allowed.' });
            }
            return res.status(400).json({ error: err.message });
        }
        shareFile(req, res);
    });
});

// Ab GET request ki zarurat nahi hai kyuki hum Socket se file bhejenge,
// Phir bhi direct access ke liye agar rakhna chaho toh:
fileRouter.get("/:roomId", getFile);

module.exports = fileRouter;