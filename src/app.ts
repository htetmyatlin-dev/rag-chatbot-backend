import express from "express";
import { globalErrorHandler } from "./middleware/error.middleware.js";
import { mainRouter } from "./routes/index.js";
import morgan from "morgan";
import cookieParser from 'cookie-parser';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/api/uploads", express.static("uploads"));
app.use("/api/", mainRouter)
app.use(globalErrorHandler);

export { app };