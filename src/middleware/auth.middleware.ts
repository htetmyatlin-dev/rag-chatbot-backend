import { Response, NextFunction } from 'express';
import { AppError } from "../utils/app.error.js";
import { prisma } from "../config/prisma.js";
import { verifyJwtToken } from "../services/jwt.service.js";
import { AuthRequest } from "../types/index.js";

export const isAuthenticated = async (
    req: AuthRequest,
    _res: Response,
    next: NextFunction
) : Promise<void> => {
    const token = req.cookies.access_token;
    if (!token) throw new AppError("Unauthorized!", 401);
    const decoded = verifyJwtToken(token);
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user) throw new AppError("Unauthorized!", 401);
    req.user = user;
    next();
}