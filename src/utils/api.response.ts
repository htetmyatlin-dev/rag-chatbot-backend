import { Response } from 'express';

export const sendSuccessResponse = (
    response: Response,
    data: object | null,
    message: string = "Success",
    statusCode: number = 200
): Response => {
    return response.status(statusCode).json({
        success: true,
        message,
        data
    })
}

export const sendErrorResponse = (
    response: Response,
    message: string = "Error",
    statusCode: number
): Response => {
    return response.status(statusCode).json({
        success: false,
        message,
    })
}

export const sendCookieResponse = (
    response: Response,
    token: string,
): void => {
    response.cookie("access_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 1000 * 60 * 60 * 24
    });
}