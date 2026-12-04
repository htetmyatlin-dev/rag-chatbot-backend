import fs from "node:fs";
import { PDFParse } from "pdf-parse";
import { AppError } from "../utils/app.error.js";
import { prisma } from "../config/prisma.js";
import { DocumentStatus } from "../generated/prisma/enums.js";
import { Document } from "../generated/prisma/client.js";
import {saveDocumentChunksService} from "./document.chunks.service.js";
import mammoth from "mammoth";

const readTextFile = async (path: string) : Promise<string> => {
    return await fs.promises.readFile(path, "utf-8");
}

const readDocxFile = async (path: string) : Promise<string> => {
    return (await mammoth.extractRawText({path})).value;
}

const readPdfFile = async (path: string): Promise<string> => {
    const buffer = await fs.promises.readFile(path);
    const parser = new PDFParse({ data: buffer });
    return (await parser.getText()).text;
}

const extractText= async (
    filePath: string
) : Promise<string> => {
    const fileExtension = filePath.split('.').pop()?.toLowerCase();
    let text = "";
    switch (fileExtension) {
        case 'txt':
        case 'md':
            text = await readTextFile(filePath);
            break;
        case 'docx':
            text = await readDocxFile(filePath);
            break;
        case 'pdf':
            text = await readPdfFile(filePath);
            break;
        default:
            throw new AppError(`Unsupported file type: ${fileExtension}`, 400);
    }
    const extractedText = text
        .replace(/\r\n/g, "\n")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    if (!extractedText) throw new AppError("No readable text found in PDF.", 400);
    return extractedText;
}

export const processDocumentService = async (
    payload: Record<'userId' | 'filename' | 'filePath', string>
) : Promise<{ document: Document,  extractedCharacters: number, totalChunks: number }> => {
    const document = await prisma.document.create({
        data: { ...payload, status: DocumentStatus.PROCESSING }
    })
    try {
        const extractedText = await extractText(payload.filePath);

        // generate chunks, embeddings, and save to database
        const { totalChunks } = await saveDocumentChunksService(document.id, extractedText);

        const updatedDocument = await prisma.document.update({
            where: { id: document.id },
            data: { status: DocumentStatus.COMPLETED }
        })

        return {
            document: updatedDocument,
            extractedCharacters: extractedText.length,
            totalChunks,
        }
    } catch (err) {
        console.log(err)
        await prisma.document.update({
            where: { id: document.id },
            data: { status: DocumentStatus.FAILED }
        })
        throw new AppError("Failed to process document.", 500)
    }
}