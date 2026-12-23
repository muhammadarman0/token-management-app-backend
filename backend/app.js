import express from "express";
import dotenv from "dotenv";
import { errorMiddleware } from "./middleware/middleware.js";

dotenv.config();

const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.send("Health check");
});

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});

app.use(errorMiddleware);

export default app;