import { Request, Response  } from "express";
import User from "../models/User";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import  generateOTP  from "../utils/generateOtp";
import sendOTPEmail from "../services/messagingService";
import dotenv from "dotenv";
dotenv.config();

const otpStore: {
  [email: string]: {
    otp: string;
    expiresIn: Date;
  };
} = {};

export const createUser = async (req: Request, res: Response):Promise<any> => {
    try {
        const { username, email, password, role } = req.body;

        if(!username || !email || !password){
            return res.status(400).json({
                message: "All field are required"
            });
        }

        const existingUser = await User.findOne({ email });

        if(existingUser){
            return res.status(409).json({
                message: "User with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            role: role || "user"
        });
        await newUser.save();

        const token = jwt.sign(
        { id: newUser._id },
            process.env.JWT_SECRET as string,
        { expiresIn: "24h" }
        );

        return res.status(201).json({
            success: true,
            message:"User created successfully",
            user: newUser,
            token: token
        });
    } catch (error) {
        console.error("Error creating user:", error);
        return res.status(500).json({
            success: false,
            message:"Internal server error",
            error: error
        });
    }
}

export const login = async (req: Request, res: Response): Promise<any> => {
    try {
        const { email, password } = req.body;
        if(!email || !password){
            return res.status(400).json({
                message:"Email and password are required"
            });
        }

        const user = await User.findOne({ email });
        if(!user){
            return res.status(401).json({
                message:"User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ 
            message: "Invalid password" 
            });
        }

        const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET as string, {
            expiresIn: "24h", // Token valid for 24 hours
        });

        return res.status(200).json({
            success: true,
            message:"Login successfully",
            user: { name: user.username, email: user.email },
            token: token
        });
    } catch (error) {
        console.error("Error logging in:", error);
        return res.status(500).json({
            success: false,
            message:"Internal server error",
            error: error
        });
    }
}

export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { email, phoneNumber } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ 
          success: false, message: "Email is required." 
        });
    }

    console.log(email, phoneNumber);

    const otp = generateOTP();
    console.log(otp);
    otpStore[email] = {
      otp,
      expiresIn: new Date(Date.now() + 10 * 60 * 1000), // 10 mins
    };

    otpStore[phoneNumber] = {
        otp,
        expiresIn: new Date(Date.now() + 10 * 60 * 1000), // 10 mins
    };

    if(email){
        const data= await sendOTPEmail(email, otp);
        return res.status(200).json({
            success: true,
            message: "OTP sent to your email.",
        });
    } else if(phoneNumber){
        // await sendOTPSMS(phoneNumber, otp); // Implement this function in messagingService
        return res.status(200).json({
            success: true,
            message: "OTP sent to your phone number.",
        });
    } 
  } catch (error) {
    console.error("Error sending OTP:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP. Please try again.",
    });
  }
};

export const verifyOTP = async (req: Request, res: Response): Promise<any> => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ 
        message: "Email and OTP are required." 
      });
    }

    const record = otpStore[email];
    console.log(record);

    if (!record || record.otp !== otp || record.expiresIn < new Date()) {
      return res.status(400).json({ 
        message: "Invalid or expired OTP." 
      });
    }

    delete otpStore[email];

    return res.status(200).json({
      success: true,
      message: "OTP verified. Proceed to set a new password.",
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.status(500).json({ 
      success: false,
      message: "Failed to verify OTP." 
    });
  }
};

export const resetPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { newPassword, confirmPassword } = req.body;
  try {
    const userId = (req as Request & { user?: { id: string } }).user?.id;
    if (!newPassword || !confirmPassword) {
     res
        .status(400)
        .json({ 
          message: "New password and confirm password are required." 
        });
        return;
    }

    if (newPassword !== confirmPassword) {
       res.status(400).json({ message: "Passwords do not match." });
       return;
    }

    const user = await User.findById(userId);
    if (!user) {
       res.status(404).json({ message: "User not found." });
       return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Error setting new password:", error);
    res.status(500).json({ 
      success: false,
      message: "Failed to update password." 
    });
  }
};

export const getAllUsers = async (req: Request, res: Response): Promise<any> => {
  try {
    const users = await User.find({role:"user"}).select("-password");
    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    console.error("Fetch users error:", error);
    return res.status(500).json({
        success: false,
        message: "Internal Server error",
        error,
        });
    }
}

