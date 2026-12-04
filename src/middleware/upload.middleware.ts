import multer, { diskStorage, FileFilterCallback, StorageEngine } from "multer";
import { Request } from "express";
import fs from "node:fs";
import path from "path";
import { v4 as uuid } from "uuid";
import {AppError} from "../utils/app.error.js";

type CallBack = (error: Error | null, filename: string) => void

const storage: StorageEngine = diskStorage({
    destination: function (req: Request, file: Express.Multer.File, cb: CallBack) {
        try {
            fs.mkdirSync("uploads", { recursive: true });
            cb(null, "uploads");
        } catch (error: unknown) {
            cb(error instanceof Error ? error : new Error(String(error)), "");
        }
    },
    filename: (req, file, cb: CallBack) => {
        const fileName = uuid() + path.extname(file.originalname);
        cb(null, fileName);
    }
})

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowedTypes: string[] = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
        "text/markdown"
    ];
    if (!allowedTypes.includes(file.mimetype)) {
        return cb(new AppError("File type not supported!", 400));
    }
    cb(null, true);
}

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fieldSize: 50 * 1024 * 1024,
    }
});