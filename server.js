import express from 'express'
import mongoose from 'mongoose'
import multer from 'multer'
import path from 'path'
import { File } from './models/Url.js';
import { v2 as cloudinary } from 'cloudinary';
cloudinary.config({
    cloud_name: 'duftcuhed',
    api_key: '117193549866425',
    api_secret: "fIzErguBVGUBQw4ms3WLfotwLOA",
});

const app = express();
app.use(express.static('public'));// middleware to serve static file like css

mongoose.connect("mongodb://127.0.0.1:27017/imageuploader",
    {
        dbName: "Img_Uploader",
    }
)
    .then(() => console.log(`MongoDb connected..!`))
    .catch((err) => console.log(err));

// Make route to render your index.ejs file

app.get('/', (req, res) => {
    res.render("index.ejs", { url: null })
});


const storage = multer.diskStorage({
    // destination: "./public/uploads",
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + path.extname(file.originalname);
        cb(null, file.fieldname + "-" + uniqueSuffix);
    },
});

const upload = multer({ storage: storage })

app.post('/upload', upload.single('file'), async (req, res) => {
    const file = req.file.path

    const cloudinaryRes = await cloudinary.uploader.upload(file, {
        folder: "Image_Uploader",
    })

    // Save to Database
    const db = await File.create({
        filename: file.originalname,
        public_id: cloudinaryRes.public_id,
        imgUrl: cloudinaryRes.secure_url,
    });

    res.render("index.ejs", { url: cloudinaryRes.secure_url })
    //  res.json({ message: 'File Uploaded Successfully!', cloudinaryRes })

});

const port = 1000;
app.listen(port, () => console.log(`server is running on port ${port}`))
