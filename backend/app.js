require("dotenv").config();

const express=require("express");
const cors=require("cors");
// const db = require("./config/db");
const authRoutes = require("./Routes/authRoutes");
const userRoutes=require('./Routes/userRoutes')
const friendRoutes = require("./Routes/friendRoutes");
const postRoutes = require("./Routes/postRoutes");
const likeRoutes = require("./Routes/likeRoutes");
const commentRoutes = require("./Routes/commentRoutes");
const notificationRoutes = require("./Routes/notificationRoutes");
const storyRoutes = require("./Routes/storyRoutes");
const followRoutes = require("./Routes/followRoutes");
const messageRoutes = require("./Routes/messageRoutes");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const MessageService = require("./Services/messageService");
const NotificationService = require("./Services/notificationService");



const app=express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"],
    },
});


app.use(cors());
app.use(express.json());


app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/users", followRoutes);
app.use("/api/messages", messageRoutes);
console.log("FOLLOW ROUTES LOADED");
app.use("/uploads", express.static("uploads"));
NotificationService.setIO(io);

app.get("/api/test", (req, res) => {
    res.json({
        message: "API route is working"
    });
});

app.get("/",(req,res)=>{
    res.json({message:"Welcome to the social media app"});
});

// Socket authentication middleware — JWT verify karta hai connection ke waqt
io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
        return next(new Error("Authentication required"));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id; // tumhare generateToken.js ke payload shape ke hisaab se adjust karo
        next();
    } catch (err) {
        next(new Error("Invalid token"));
    }
});

const onlineUsers = new Map(); // userId -> Set of socketIds

io.on("connection", (socket) => {
    const userId = String(socket.userId);

    console.log(`User connected: ${userId}`);

    // User ke existing sockets nikalo
    if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
    }

    onlineUsers.get(userId).add(socket.id);

    // Private messages ke liye user room
    socket.join(`user_${userId}`);

    // Current client ko currently online users ki list bhejo
    socket.emit(
        "online_users",
        Array.from(onlineUsers.keys())
    );

    // Baaki connected users ko batao ki ye user online hai
    socket.broadcast.emit("user_online", {
        userId,
    });

    socket.on("send_message", async ({ receiverId, text }) => {
        try {
            const message = await MessageService.sendMessage(
                socket.userId,
                receiverId,
                text
            );

            // Sender ko confirmation
            socket.emit("message_sent", message);

            // Receiver ko real-time message
            io.to(`user_${receiverId}`).emit(
                "receive_message",
                message
            );

        } catch (error) {
            socket.emit("message_error", {
                message: error.message,
            });
        }
    });

    socket.on("typing", ({ receiverId }) => {
        io.to(`user_${receiverId}`).emit(
            "user_typing",
            {
                userId: socket.userId,
            }
        );
    });

    socket.on("stop_typing", ({ receiverId }) => {
        io.to(`user_${receiverId}`).emit(
            "user_stop_typing",
            {
                userId: socket.userId,
            }
        );
    });
    socket.on('mark_read', async ({ conversationId, otherUserId }) => {
    try {
        await MessageService.markRead(conversationId, socket.userId);
        // Sender ko batao ki unke messages read ho gaye — turant blue tick dikhega
        io.to(`user_${otherUserId}`).emit('messages_read', {
            conversationId,
            readBy: socket.userId,
        });
    } catch (error) {
        console.error('mark_read failed:', error.message);
    }
});

    socket.on("get_online_users", () => {
        socket.emit(
            "online_users",
            Array.from(onlineUsers.keys())
        );
    });

    socket.on("disconnect", () => {
        console.log(`User disconnected: ${userId}`);

        const userSockets = onlineUsers.get(userId);

        if (!userSockets) return;

        // Sirf current tab/device ka socket remove karo
        userSockets.delete(socket.id);

        // Agar user ke koi aur sockets nahi hain
        if (userSockets.size === 0) {
            onlineUsers.delete(userId);

            io.emit("user_offline", {
                userId,
            });
        }
    });
});


const PORT = process.env.PORT || 3000;


server.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});       