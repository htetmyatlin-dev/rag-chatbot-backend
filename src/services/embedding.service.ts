import ollama from "ollama";

const MODEL = process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text";
const DIMENSIONS = 768;

export const generateEmbeddingService = async (
    textChunk: string,
): Promise<number[]> => {
    const response = await ollama.embed({
        model: MODEL,
        input: textChunk,
    });
    const embedding = response.embeddings?.[0];

    if (!embedding || embedding.length !== DIMENSIONS) {
        throw new Error("Failed to generate a valid embedding.");
    }

    return embedding;
}

export const generateEmbeddingsService = async (
    textChunks: string[],
): Promise<number[][]> => {
    if (textChunks.length === 0) return [];
    const response = await ollama.embed({
        model: MODEL,
        input: textChunks.map((text) => `search_document: ${text}`),
    });
    const embeddings = response.embeddings;

    if (
        embeddings.length !== textChunks.length ||
        embeddings.some((embedding) => embedding.length !== DIMENSIONS)
    ) {
        throw new Error("Invalid document embedding dimensions.");
    }

    return embeddings;
}