import { Router } from "express";
import { getUserProfile, login, logout, register } from "../controllers/auth.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js";
import {upload} from "../middleware/upload.middleware.js";
import { uploadDocument } from "../controllers/document.controller.js";
import { searchDocuments } from "../controllers/retrieval.controller.js";
import {
    createChat,
    deleteChatById,
    getChatById,
    getUserChats,
    renameChatTitle, sendChatMessage
} from "../controllers/chat.controller.js";
const mainRouter = Router();

// Auth Routes
const authRouter = Router();
authRouter.post("/register", register)
authRouter.post("/login", login)
authRouter.post("/logout", logout);
authRouter.get("/user-profile", isAuthenticated, getUserProfile);

// Doc Routes
const docRouter = Router();
docRouter.post("/upload", isAuthenticated, upload.single("doc_file"), uploadDocument);
docRouter.post("/ask", isAuthenticated, searchDocuments);

// Chat Routes
const chatRouter = Router();
chatRouter.use(isAuthenticated);
chatRouter.route("/")
    .post(createChat)
    .get(getUserChats);
chatRouter.route("/:chatId")
    .get(getChatById)
    .patch(renameChatTitle)
    .delete(deleteChatById);
chatRouter.post("/:chatId/messages/send", sendChatMessage);

mainRouter.use("/auth", authRouter);
mainRouter.use("/doc", docRouter);
mainRouter.use("/chat", chatRouter);

export { mainRouter };

