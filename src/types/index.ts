import { User } from "../generated/prisma/client.js";
import { Request } from "express";

export interface RegisterPayload {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export interface AuthRequest extends Request {
    user?: User
}