import {Request, Response, NextFunction} from "express";
import {AppError} from "../utils/app.error.js";
import {sendErrorResponse} from "../utils/api.response.js";

export const globalErrorHandler = (
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
) : Response => {
    console.log(err);
    const errMsg: string = err instanceof AppError ? err.message : "Internal Server Error";
    const statusCode: number = err instanceof AppError ? err.statusCode : 500;
    return sendErrorResponse(res, errMsg, statusCode);
}