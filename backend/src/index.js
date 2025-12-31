import express from "express"
import dotenv from "dotenv"
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js"
import connectDB from "./lib/db.js";
import cookieparser from "cookie-parser"

dotenv.config();

const app = express();

const port = process.env.PORT;

app.use(express.json())
app.use(cookieparser())

app.use('/api/auth', authRoutes)
app.use('/api/message', messageRoutes)

app.listen(port, () => {
    console.log(`server is running on port ${port}`);
    connectDB();
})