import {Chat, Message, MessageRole} from "../generated/prisma/client.js";
import {AppError} from "../utils/app.error.js";
import { prisma } from "../config/prisma.js";
import {askDocumentQuestion} from "./llm.generation.service.js";

export const renameChatTitleService = async (
    userId: string,
    chatId: string,
    newTitle: string
) : Promise<Chat> => {
    const chat = await prisma.chat.findFirst({
        where: { id: chatId.toString() }
    })
    if (!chat) throw new AppError("Chat not found.", 404);
    if (chat.userId !== userId) throw new AppError("Unauthorized.", 403);
    return await prisma.chat.update({
        where: { id: chatId.toString() },
        data: { title: newTitle }
    })
}

export const deleteChatService = async (
    userId: string,
    chatId: string
) : Promise<void> => {
    const chat = await prisma.chat.findFirst({
        where: { id: chatId }
    })
    if (!chat) throw new AppError("Chat not found.", 404);
    if (chat.userId !== userId) throw new AppError("Unauthorized.", 403);
    await prisma.chat.delete({
        where: { id: chatId }
    })
}

export const sendChatMessageService = async (
    userId: string,
    chatId: string,
    question: string
) => {
    const chat = await prisma.chat.findFirst({
        where: { id: chatId.toString(), userId }
    })
    if (!chat) throw new AppError("Chat not found.", 404);

    // fetch the latest messages before saving the new question
    const previousMessages: Message[] = await prisma.message.findMany({
        where: { chatId },
        orderBy: { createdAt: "desc" },
        take: 10,
    })
    const history = previousMessages.reverse().map(msg => ({
        role: msg.role,
        content: msg.content
    }))

    // save user's question
    await prisma.message.create({
        data: {
            chatId,
            role: MessageRole.USER,
            content: question,
        }
    })

    const result = await askDocumentQuestion(question, userId, history);

    // save llm generated message
    const message = await prisma.message.create({
        data: {
            chatId,
            role: MessageRole.ASSISTANT,
            content: result.answer,
        }
    })

    // set the chat title from its first question
    if (!chat.title || chat.title === "New chat") {
        await prisma.chat.update({
            where: { id: chatId },
            data: { title: question.slice(0, 60) }
        })
    } else {
        await prisma.chat.update({
            where: { id: chatId },
            data: { updatedAt: new Date() },
        })
    }

    return {
        question,
        answer: result.answer,
        messageId: message.id,
        sources: result.sources
    }
}