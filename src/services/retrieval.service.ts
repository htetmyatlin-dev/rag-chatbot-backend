import {generateEmbeddingService} from "./embedding.service.js";
import {prisma} from "../config/prisma.js";

interface RetrievedChunk {
    id: string;
    documentId: string;
    filename: string;
    content: string;
    chunkIndex: number;
    pageNumber: number | null;
    similarity: number;
}

export const searchSimilarChunks = async (
    question: string,
    userId: string,
    topK: number = 5,
) : Promise<RetrievedChunk[]> => {
    const questionEmbedding = await generateEmbeddingService(question);
    const vector = JSON.stringify(questionEmbedding);
    return await prisma.$queryRaw<RetrievedChunk[]>`
        SELECT
            dc.id, dc."documentId", d.filename, dc.content, dc."chunkIndex", dc."pageNumber",
            ( 1 - (dc.embedding <=> ${vector}::vector) )::float8 AS similarity
        FROM "DocumentChunk" dc
        INNER JOIN "Document" d ON dc."documentId" = d.id
        WHERE d.status = 'COMPLETED' AND dc.embedding IS NOT NULL AND d."userId" = ${userId}
        ORDER BY
            dc.embedding <=> ${vector}::vector ASC
        LIMIT ${topK}
    `;
}