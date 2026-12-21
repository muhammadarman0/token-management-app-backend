const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Token = require("../models/Token");

const getDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalDoctors, totalTokens, pendingTokens, completedTokens, cancelledTokens] =
      await Promise.all([
        User.countDocuments({ role: "patient" }),
        Doctor.countDocuments(),
        Token.countDocuments(),
        Token.countDocuments({ status: "pending" }),
        Token.countDocuments({ status: "completed" }),
        Token.countDocuments({ status: "cancelled" }),
      ]);

    res.status(200).json({
      success: true,
      data: { totalUsers, totalDoctors, totalTokens, pendingTokens, completedTokens, cancelledTokens },
    });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().populate("user", "name email phone").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: doctors.length, data: doctors });
  } catch (error) {
    next(error);
  }
};

const createDoctor = async (req, res, next) => {
  try {
    const { name, email, password, phone, specialization, fee } = req.body || {};

    if (![name, email, password, specialization].every((v) => typeof v === "string" && v.trim())) {
      const error = new Error("name, email, password and specialization are required");
      error.statusCode = 400;
      throw error;
    }
    if (password.length < 6) {
      const error = new Error("Password must be at least 6 characters");
      error.statusCode = 400;
      throw error;
    }
    if (await User.findOne({ email: email.trim().toLowerCase() })) {
      const error = new Error("Email already registered");
      error.statusCode = 409;
      throw error;
    }

    const user = await User.create({
      name,
      email,
      phone,
      password: await bcrypt.hash(password, 10),
      role: "doctor",
    });

    let doctor;
    try {
      doctor = await Doctor.create({ user: user._id, specialization, fee });
    } catch (error) {
      await User.findByIdAndDelete(user._id); // do not leave a half-created doctor
      throw error;
    }

    res.status(201).json({
      success: true,
      data: {
        ...doctor.toObject(),
        user: { _id: user._id, name: user.name, email: user.email, phone: user.phone },
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      const error = new Error("Invalid user id");
      error.statusCode = 400;
      throw error;
    }
    if (String(req.user._id) === id) {
      const error = new Error("You cannot delete your own account");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findById(id);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    const doctor = await Doctor.findOne({ user: id });
    const related = doctor ? [{ patient: id }, { doctor: doctor._id }] : [{ patient: id }];
    await Token.updateMany(
      { $or: related, status: { $in: ["pending", "in-progress"] } },
      { status: "cancelled" }
    );
    if (doctor) await doctor.deleteOne();
    await user.deleteOne();

    res.status(200).json({ success: true, message: "User deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard, getUsers, getDoctors, createDoctor, deleteUser };
