import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

// ======================== REGISTER ========================

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    console.log("New user registered successfully");

    return res.status(201).json({
      message: "User registered successfully",
    });

  } catch (err) {
    console.error("Register error:", err);

    return res.status(500).json({
      message: "Unable to register user. Please try again.",
    });
  }
};

// ======================== LOGIN ========================

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("Login error:", err);

    return res.status(500).json({
      message: "Unable to login. Please try again.",
    });
  }
};

// ======================== FORGOT PASSWORD ========================

// Temporarily disabled for portfolio version.

export const forgotPassword = async (req, res) => {
  return res.status(503).json({
    message:
      "Password recovery is currently unavailable in this demo version.",
  });
};

// ======================== RESET PASSWORD ========================

// Temporarily disabled for portfolio version.

export const resetPassword = async (req, res) => {
  return res.status(503).json({
    message:
      "Password reset is currently unavailable in this demo version.",
  });
};