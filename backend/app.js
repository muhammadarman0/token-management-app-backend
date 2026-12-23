import express from "express";
import dotenv from "dotenv";
import errorMiddleware from "../middleware/middleware.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

app.get("/api/health", (req, res) => {
    res.json({ message: "Server is running" });
});

app.use("/api/auth", authRoutes);

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});

app.use(errorMiddleware);