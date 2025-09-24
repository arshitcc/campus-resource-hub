import express, { Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware";
import connectDB from "./db/db";

dotenv.config({
  path: "./.env",
});

const PORT = process.env.PORT || 6969;

const app = express();

app.use(
  cors({
    origin: [process.env.CORS_ORIGIN!, process.env.CLIENT_URL!],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.route("/").get((req: Request, res: Response) => {
  res.status(200).send("Server is up and running ");
});

import healthCheckRouter from "./routes/healthcheck.route";
import authRouter from "./routes/users.route";
import resourceRouter from "./routes/resources.route";

app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/users", authRouter);
app.use("/api/v1/resources", resourceRouter);

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.info("⚙️  Server is running on PORT: " + process.env.PORT);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error: ", error);
  });

app.use(errorHandler);
