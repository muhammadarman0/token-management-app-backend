import express from "express";
import { login, logout, forgetPassword, updateProfile, me, resetPassword, signup } from "../controllers/authController.js";

const authRoutes = express.Router();

authRoutes.post("/signup", signup);
authRoutes.post("/login", login);
authRoutes.post("/logout", logout);
authRoutes.get("/me", me);
authRoutes.put("/update-profile", updateProfile);
authRoutes.post("/forget-password", forgetPassword);
authRoutes.post("/reset-password", resetPassword);

export default authRoutes;