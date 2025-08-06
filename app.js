const express = require('express');
const dotenv =  require('dotenv');
const connectDB = require('./config/db');
const userRoutes = require('./routes/user.routes');
const postRotues = require ('./routes/post.routes')
const followRoutes = require('./routes/Follow.Unfollow.routes')
const cookieParser = require("cookie-parser");
const app = express();

dotenv.config();
connectDB();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));
app.use('/api/user', userRoutes);
app.use('/api/post', postRotues);
app.use('/api/user', followRoutes);
app.listen(3000, () => console.log("Server running on port 3000"));


