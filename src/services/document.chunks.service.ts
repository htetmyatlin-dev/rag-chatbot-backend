import { v4 as uuid } from "uuid";
import { prisma } from "../config/prisma.js";
import {AppError} from "../utils/app.error.js";
import {generateEmbeddingsService} from "./embedding.service.js";

export const saveDocumentChunksService = async(
    documentId: string,
    extractedText: string
) => {
    const chunks = splitTextIntoChunks(extractedText);

    if (chunks.length === 0) throw new AppError("No chunks generated from this document.", 400);

    const batchSize = 100;

    const chunkRecords: {
        content: string;
        chunkIndex: number;
        embedding: number[];
    } [] = [];

    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const embeddings = await generateEmbeddingsService(batch);
        batch.forEach((content, index) => {
            chunkRecords.push({
                content,
                chunkIndex: i + index,
                embedding: embeddings[index],
            });
        })
    }

    await saveDocumentChunks(documentId, chunkRecords);

    return { totalChunks: chunks.length };
}

const splitTextIntoChunks = (
    text: string,
    chunkSize: number = 1000,
    overlap: number = 150
) : string[] => {
    if (chunkSize <= 0 || overlap < 0 || overlap >= chunkSize) {
        throw new AppError("Invalid chunk size or overlap.", 400);
    }

    const normalizeText = text.replace(/\s+/g, " ").trim();

    const chunks: string[] = [];
    let startIndex = 0;

    while (startIndex < normalizeText.length) {
        let endIndex = Math.min(startIndex + chunkSize, normalizeText.length);
        if (endIndex < normalizeText.length) {
            const section = normalizeText.slice(startIndex, endIndex);

            // find the last sentence boundary within the chunk
            const boundaries = [
                section.lastIndexOf(". "),
                section.lastIndexOf("? "),
                section.lastIndexOf("! "),
                section.lastIndexOf(" "),
            ];

            // find the best boundary to split the chunk
            const bestBoundary = Math.max(...boundaries);

            // if the best boundary is found, and it's withing a reasonable range, adjust the endIndex to split at that boundary
            if (bestBoundary > chunkSize * 0.6) {
                endIndex= startIndex + bestBoundary + 1;
            }
        }

        const chunk = normalizeText.slice(startIndex, endIndex).trim();

        if (chunk) chunks.push(chunk);
        if (endIndex >= normalizeText.length) break;

        startIndex += endIndex - overlap;
    }
    return chunks;
}

const saveDocumentChunks = async (
    documentId: string,
    chunks: { content: string, chunkIndex: number; embedding: number[] }[],
): Promise<void> =>{
    const batchSize = 50;
    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const queries = batch.map((chunk) => {
            const id = uuid();
            const vector = JSON.stringify(chunk.embedding);
            return prisma.$executeRaw`
                INSERT INTO "DocumentChunk"
                ( "id", "documentId", "content", "chunkIndex", "embedding", "createdAt" )
                VALUES
                ( ${id}, ${documentId}, ${chunk.content}, ${chunk.chunkIndex}, ${vector}, NOW() )
            `
        });

        await prisma.$transaction(queries);
    }
}