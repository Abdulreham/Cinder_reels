const mongoose = require('mongoose');
const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URL).
    then(()=> console.log("Database connected...")).
    catch((err)=> console.error('DB connection error:', err))
};
module.exports = connectDB;