import express from "express";
import cookieParser from "cookie-parser";
import { initDb } from "./src/config/initDb.js";
import { UPLOAD_ROOT } from "./src/utils/files.js";
import authRoutes from "./src/routes/authRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import postRoutes from "./src/routes/postRoutes.js";
import commentRoutes from "./src/routes/commentRoutes.js";
import challengeRoutes from "./src/routes/challengeRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import projectRoutes from "./src/routes/projectRoutes.js";
import taskRoutes from "./src/routes/taskRoutes.js";
import notificationRoutes from "./src/routes/notificationRoutes.js";
import publicRoutes from "./src/routes/publicRoutes.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Uploaded pictures. nosniff stops browsers from treating a file as something else.
app.use(
  "/uploads",
  express.static(UPLOAD_ROOT, {
    maxAge: "7d",
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/public", publicRoutes);
app.use("/api", notificationRoutes);

app.get("/", (req, res) => {
  res.send("Hello coder, i am from backend");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "Ok",
    message: "The server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "Frame Flow",
    version: "v1.6.0",
  });
});

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start server:", error.message);
    process.exitCode = 1;
  }
}

start();
