import { RegisterPayload } from "../types/index.js";
import { AppError } from "../utils/app.error.js";
import { prisma } from "../config/prisma.js";
import { User } from "../generated/prisma/client.js";
import bcrypt from "bcrypt";
import { generateJwtToken } from "./jwt.service.js";

export const registerService = async (payload: RegisterPayload): Promise<{ user: User, token: string }> => {
    const { username, email, password, confirmPassword } = payload;
    if (!username.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
        throw new AppError("All fields are required", 400);
    }
    if (password.length < 8) {
        throw new AppError("Password must be at least 8 characters long", 400);
    }
    if (password !== confirmPassword) {
        throw new AppError("Passwords do not match", 400);
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
        throw new AppError("Email address is invalid", 400);
    }
    if (await prisma.user.findUnique({ where: { email } })) {
        throw new AppError("User with this email already exists", 403);
    }

    const hashed = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
        data: {
            username: username.trim(),
            email: email.trim(),
            password: hashed,
        }
    });

    const token = generateJwtToken(newUser.id);

    return { user: newUser, token };
}

export const loginService = async (payload: Pick<RegisterPayload, "email" | "password">): Promise<{ user: User, token: string }> => {
    const { email, password } = payload;

    const user = await prisma.user.findUnique({ where: { email: email.trim() } });

    if (!user) throw new AppError("Incorrect email or password", 400);

    if (!await bcrypt.compare(password, user.password)) {
        throw new AppError("Incorrect email or password", 400);
    }

    const token = generateJwtToken(user.id);

    return { user, token };
}