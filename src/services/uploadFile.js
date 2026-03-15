const fs = require('fs');
const path = require('path');
const { UPLOADS_DIR } = require('../../config');

const uploadFile = async (file) => {
    try {
        const fileBuffer = file.buffer;
        const originalName = file.originalname;
        const mimeType = file.mimetype;
        const size = file.size;

        // unique filename to avoid overwrite
        const uniqueName = Date.now() + '-' + originalName;
        const uploadPath = path.join(UPLOADS_DIR, uniqueName);

        // write buffer to file
        fs.writeFileSync(uploadPath, fileBuffer);

        return {
            uniqueName,
            originalName,
            mimeType,
            size
        }

    } catch (error) {
        return error
    }
}

module.exports = { uploadFile }