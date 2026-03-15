const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    filename: String,
    originalname: String,
    mimetype: String,
    size: Number,
    roomId: { type: String, required: true }
}, { timestamps: true })

const fileModel = new mongoose.model("File", fileSchema);

module.exports = fileModel;