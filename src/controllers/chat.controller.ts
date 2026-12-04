import { AuthRequest } from "../types/index.js";
import { Response, NextFunction } from "express";
import {AppError} from "../utils/app.error.js";
import {prisma} from "../config/prisma.js";
import {sendSuccessResponse} from "../utils/api.response.js";
import {deleteChatService, renameChatTitleService, sendChatMessageService} from "../services/chat.service.js";

export const createChat = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    const title = req.body?.title || "New chat";
    try {
        const chat = await prisma.chat.create({
            data: { userId: req.user!.id, title }
        })
        sendSuccessResponse(res, { chat }, "Chat created successfully.", 201);
    } catch (err) { next(err) }
}

export const renameChatTitle = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    const { title } = req.body;
    if (!title) throw new AppError("Chat title is required.", 400);
    const { chatId } = req.params;
    if (!chatId) throw new AppError("Chat ID is required.", 400);
    try {
        const chat = await renameChatTitleService(req.user!.id, chatId.toString(), title);
        sendSuccessResponse(res, { chat }, "Chat title updated successfully.", 200);
    } catch (err) { next(err) }
}

export const getUserChats = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    try {
        const chats = await prisma.chat.findMany({
            where: { userId: req.user!.id },
            orderBy: { updatedAt: "desc" }
        })
        sendSuccessResponse(res, { chats }, "User chats retrieved successfully.", 200);
    } catch (err) { next(err) }
}

export const getChatById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    const { chatId } = req.params;
    if (!chatId) throw new AppError("Chat ID is required.", 400);
    try {
        const chat = await prisma.chat.findFirst({
            where: { id: chatId.toString(), userId: req.user!.id },
            include: { messages: { orderBy: { createdAt: "asc" } } }
        })
        sendSuccessResponse(res, { chat }, "Chat retrieved successfully.", 200);
    } catch (err) { next(err) }
}

export const deleteChatById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    const { chatId } = req.params;
    if (!chatId) throw new AppError("Chat ID is required.", 400);
    try {
        await deleteChatService(req.user!.id, chatId.toString());
        sendSuccessResponse(res, null, "Chat deleted successfully.", 200);
    } catch (err) { next(err) }
}

export const sendChatMessage = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) : Promise<void> => {
    const { chatId } = req.params;
    if (!chatId) throw new AppError("Chat ID is required.", 400);
    const { message } = req.body;
    if (!message) throw new AppError("Message is required.", 400);
    try {
    const data = await sendChatMessageService(req.user!.id, chatId.toString(), message)
        sendSuccessResponse(res, data, "Message sent successfully.", 200);
    } catch (err) { next(err) }
}