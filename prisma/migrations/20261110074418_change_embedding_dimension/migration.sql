DROP INDEX IF EXISTS document_chunks_embedding_idx;

ALTER TABLE "DocumentChunk"
DROP COLUMN "embedding";

ALTER TABLE "DocumentChunk"
    ADD COLUMN "embedding" vector(768);

CREATE INDEX document_chunks_embedding_idx
    ON "DocumentChunk"
    USING hnsw (embedding vector_cosine_ops);