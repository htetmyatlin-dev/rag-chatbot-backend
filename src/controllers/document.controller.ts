import { Response, NextFunction } from "express";
import {AppError} from "../utils/app.error.js";
import {sendSuccessResponse} from "../utils/api.response.js";
import {AuthRequest} from "../types/index.js";
import {processDocumentService} from "../services/document.service.js";

export const uploadDocument = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    const file = req.file;
    if (!file) throw new AppError("No file provided", 400);
    try {
        const { document, extractedCharacters, totalChunks } = await processDocumentService({
            userId: req.user!.id,
            filename: file.originalname,
            filePath: file.path,
        });
        const data = {
            id: document.id,
            filename: document.filename,
            status: document.status,
            extractedCharacters,
            totalChunks
        };
        sendSuccessResponse(res, data, "File uploaded successfully", 201);
    } catch (err) { next(err) }
}

