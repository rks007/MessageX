import cloudinary from "../lib/cloudinary.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";


export const getUsersForSideBar = async (req, res) => {
    try {
        
        const loggedInUserId = req.user._id; //from middleware
        const filteredUsers = await User.find({
            _id: {$ne: loggedInUserId}
        }).select("-password")


        res.status(200).json({
            filteredUsers
        })

    } catch (error) {
        console.log("Error in getUsersForSideBar controller", error);
        res.status(200).json({
            message: "Internal server Error"
        })
    }
}


export const getMessages = async (req, res) => {
    try {
        
        const {id: userToChatId} = req.params;
        const myId = req.user._id; //from middleware

        const messages = await Message.find({
            $or: [
                {
                    senderId: myId,
                    receiverId: userToChatId
                },
                {
                    senderId: userToChatId,
                    receiverId: myId
                }
            ]
        })

        res.status(200).json({
            messages
        })

    } catch (error) {
        console.log("Error in getMessages controller: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const sendMessage = async (req, res) => {

    try {
        
        const {text, image} = req.body;
        const {id: recieverId} = req.params;
        const senderId = req.user._id //from middleware

        let imageUrl;

        if(image) {
            const uploadResponse = await cloudinary.uploader.upload(image, {folder: "chatApp"})
            imageUrl = uploadResponse.secure_url
        }

        const newMessage = await Message.create({
            senderId: senderId,
            receiverId: recieverId,
            text: text,
            image: imageUrl
        })

        res.status(201).json(newMessage)


    } catch (error) {
        console.log("Error in sendMessage controller: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
}
