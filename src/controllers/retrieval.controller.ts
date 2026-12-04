import { AuthRequest } from "../types/index.js";
import { Response, NextFunction } from "express";
import {AppError} from "../utils/app.error.js";
import {sendSuccessResponse} from "../utils/api.response.js";
import {askDocumentQuestion} from "../services/llm.generation.service.js";

export const searchDocuments = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { question } = req.body;
        if ( typeof question !== "string" || question.trim().length === 0) {
            throw new AppError("Question is required!", 400);
        }
        const result = await askDocumentQuestion(question, req.user!.id);
        sendSuccessResponse(res, result, "Answer generated successfully!", 200);
    } catch (e) { next(e) }
}