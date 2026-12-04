import { Request, Response, NextFunction } from 'express';
import {loginService, registerService} from "../services/auth.service.js";
import {sendCookieResponse, sendSuccessResponse} from "../utils/api.response.js";
import {userDto} from "../dto/user.dto.js";
import {AuthRequest} from "../types/index.js";

export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    try {
        const { user, token } = await registerService(req.body);
        sendCookieResponse(res, token);
        sendSuccessResponse(res, { user: userDto(user) }, "Registration successful", 201);
    } catch (err) { next(err) }
}

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    try {
        const { user, token } = await loginService(req.body);
        sendCookieResponse(res, token);
        sendSuccessResponse(res, { user: userDto(user) }, "Login successful", 200);
    } catch (err) { next(err) }
}

export const logout = async (
    req: Request,
    res: Response
) : Promise<void> => {
    res.clearCookie("access_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });
    sendSuccessResponse(res, null,"Logout successful", 200);
}

export const getUserProfile = async (
    req: AuthRequest,
    res: Response
) : Promise<void> => {
    const user = req.user!;
    sendSuccessResponse(res, { user: userDto(user) }, "User profile fetched successful", 200);
}