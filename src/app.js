const express = require('express');
const fileRouter = require('./routes/file.route');
const path = require('path');
const dotenv = require('dotenv')
const cors = require('cors')

dotenv.config();

const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.get("/", (req, res) => {
    res.send("You are at the 3000")

})

app.use('/api/file', fileRouter)

module.exports = app;