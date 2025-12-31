import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs"

export const signup = async (req, res) => {
    const {email, fullName, password} = req.body;

    try {
        if(!email || !fullName || !password){
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        if(password.length < 6){
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            })
        }

        const user = await User.findOne({email})

        if(user){
            return res.status(400).json({
                message: "Email already exists"
            })
        }

        //hash
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)


        const newUser = await User.create({
            fullName: fullName,
            email: email,
            password: hashedPassword
        })

        //generate jwt token and store it in cookie
        generateToken(newUser._id, res)
        
        res.status(201).json({
            _id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
            profilePic: newUser.profilePic
        })

        
    } catch (error) {
        console.log("error in signup-controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

export const login = async (req, res) => {
    const {email, password} = req.body;
    try {

        if(!email || !password){
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const user = await User.findOne({email});

        if (!user){
            return res.status(400).json({
                message: "invalid credentials"
            })
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password)

        if (!isPasswordCorrect){
            return res.status(400).json({
                message: "invalid credentials"
            })
        }

        generateToken(user._id, res);

        res.status(200).json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            profilePic: user.profilePic
        })
        
    } catch (error) {
        console.log("Error in login controller", error.message);
        res.status(500).json({
            message: "internal server error"
        })
    }
}

export const logout = (req, res) => {
    try {
        res.cookie("jwt", "", {maxAge:0})
        res.status(200).json({
            message: "Logged out successfully"
        })
    } catch (error) {
        console.log("Error in logout controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

export const updateProfile = async (req, res) => {
    try {
        const {profilePic} = req.body;
        const userId = req.user._id;

        if(!profilePic){
            return res.status(400).json({
                message: "Profile pic required"
            })
        }

        const uploadResponse = await cloudinary.uploader.upload(profilePic, {folder: "chatApp"})

        const updatedUser = await User.findByIdAndUpdate(userId, {
            profilePic: uploadResponse.secure_url
        }, {new: true}) //new = true will return the user after updating the profilePic otherwise it will return the user and then update profilepic

        res.status(200).json({
            updatedUser
        })

    } catch (error) {
        console.log("Error in UpdateProfile controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

export const checkAuth = (req, res) => {
    try {
        res.status(200).json(req.user);
    } catch (error) {
        console.log("Error in checkAuth controller", error.message);
        res,status(500).json({
            message: "Internal server Error"
        })
    }
}