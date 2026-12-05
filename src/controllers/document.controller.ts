import { Response, NextFunction } from "express";
import { AppError } from "../utils/app.error.js";
import { sendSuccessResponse } from "../utils/api.response.js";
import { AuthRequest } from "../types/index.js";
import { fileProcessingQueue } from "../queues/file.processing.queue.js";

export const uploadDocument = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    const file = req.file;
    if (!file) throw new AppError("No file provided", 400);
    try {
        await fileProcessingQueue.add(
            "process-document-job",
            {
                userId: req.user!.id,
                filename: file.originalname,
                filePath: file.path,
            },
            {
                attempts: 3,
                backoff: {
                    type: "exponential",
                    delay: 1000,
                },
                removeOnComplete: true,
            }
        )
        sendSuccessResponse(res, null, "File uploaded successfully", 201);
    } catch (err) { next(err) }
}

