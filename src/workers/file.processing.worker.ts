import { Worker } from "bullmq";
import {redisConnection} from "../config/redis.js";
import {processDocumentService} from "../services/document.service.js";

const fileProcessingWorker = new Worker(
    "file-processing-queue",
    async (job) => {
        const { userId, filename, filePath } = job.data;
        await processDocumentService({
            userId,
            filename,
            filePath,
        });
    },
    {
        connection: redisConnection,
        concurrency: 5,
    }
);

fileProcessingWorker.on("completed", (job) => {
    console.log(`Job ${job?.id} completed successfully.`);
})

fileProcessingWorker.on("failed", (job, error) => {
    console.log(`Job ${job?.id} failed with error: ${error.message}`);
})

export default fileProcessingWorker;