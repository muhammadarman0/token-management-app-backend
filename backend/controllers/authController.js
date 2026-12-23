import { emailRegex } from "../utils/regex.js";
import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Get Logged In User
const getLoggedInUser = async (req) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) throw new Error("Please login first");

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);

  if (!user) throw new Error("User not found");

  return user;
};

// Signup Route
const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) throw new Error("All fields are required");

    if (password.length < 6) throw new Error("Password must be at least 6 characters long");

    if (!emailRegex.test(email)) throw new Error("Invalid email format");
    
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password: hashedPassword });
    
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    next(error);
  }
};

// Login Route
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) throw new Error("All fields are required");

    if (password.length < 6) throw new Error("Password must be at least 6 characters long");

    if (!emailRegex.test(email)) throw new Error("Invalid email format");

    const user = await User.findOne({ email });

    if (!user) throw new Error("User not found");

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) throw new Error("Invalid password");

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.status(200).json({ message: "User logged in successfully", token });
  } catch (error) {
    next(error);
  }
};

// Logout Route
const logout = async (req, res, next) => {
  try {
    res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    next(error);
  }
};

// Me Route
const me = async (req, res, next) => {
  try {
    const user = await getLoggedInUser(req);

    res.status(200).json({
      message: "User fetched successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update Profile Route
const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const user = await getLoggedInUser(req);

    if (!name && !email) throw new Error("Please provide fields to update");

    if (email && !emailRegex.test(email)) throw new Error("Invalid email format");

    if (email) {
      const existingUser = await User.findOne({ email });

      if (existingUser && existingUser._id.toString() !== user._id.toString()) {
        throw new Error("Email already in use");
      }
    }

    if (name) user.name = name;
    if (email) user.email = email;

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    next(error);
  }
};

// Forget Password Route
const forgetPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) throw new Error("Email is required");

    if (!emailRegex.test(email)) throw new Error("Invalid email format");

    const user = await User.findOne({ email });

    if (!user) throw new Error("User not found");

    const resetToken = jwt.sign(
      { id: user._id },
      process.env.JWT_RESET_SECRET,
      { expiresIn: "10m" }
    );

    res.status(200).json({
      message: "Password reset token generated successfully",
      resetToken
    });
  } catch (error) {
    next(error);
  }
};

// Reset Password Route
const resetPassword = async (req, res, next) => {
  try {
    const { resetToken, password } = req.body;

    if (!resetToken || !password) throw new Error("All fields are required");

    if (password.length < 6) throw new Error("Password must be at least 6 characters long");

    const decoded = jwt.verify(resetToken, process.env.JWT_RESET_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) throw new Error("User not found");

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;

    await user.save();

    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    next(error);
  }
};

export { signup, login, logout, me, updateProfile, forgetPassword, resetPassword };
