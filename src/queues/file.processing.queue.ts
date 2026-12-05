import { Queue } from "bullmq";
import {redisConnection} from "../config/redis.js";

export const fileProcessingQueue = new Queue("file-processing-queue", {
    connection: redisConnection
});