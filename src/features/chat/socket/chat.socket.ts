import { Server, Socket } from "socket.io";
import logger from "../../../middlewares/logger.middleware";
import { SendMessageDto } from "../dtos/chat.dto";
import { ChatService } from "../services/chat.service";
import { PrismaClient } from "@prisma/client";
import {
  addOnline,
  isOnline,
  onlineUsers,
  removeOnline,
} from "./onlineTracker";

const prisma = new PrismaClient();
const chatService = new ChatService();

async function broadcastPresenceToConversation(
  io: Server,
  conversationId: string,
  userId: string,
  online: boolean
) {
  // Get all participants of the conversation (you already have a way)
  const participants = await chatService.getConversationParticipants(
    conversationId
  );
  for (const p of participants) {
    if (p.id === userId) continue;
    // Emit to every socket of that participant
    const sockets = onlineUsers.get(p.id);
    if (sockets) {
      for (const sid of sockets) {
        io.to(sid).emit(online ? "userOnline" : "userOffline", { userId });
      }
    }
  }
}

export function setupSocket(io: Server) {
  io.on("connection", async (socket: Socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    const userId = socket.handshake.auth.userId as string | undefined;
    if (!userId) {
      socket.disconnect(true);
      return;
    }

    addOnline(userId, socket.id);

    await prisma.user.update({
      where: { id: userId },
      data: { lastSeen: new Date() },
    });

    const userConversations = await chatService.getUserConversationIds(userId);
    for (const convId of userConversations) {
      await broadcastPresenceToConversation(io, convId, userId, true);
    }

    socket.on(
      "joinConversation",
      async ({ conversationId }: { conversationId: string }) => {
        socket.join(conversationId);
        logger.info(`User ${userId} joined conversation ${conversationId}`);

        const other = await chatService.getOtherParticipant(
          conversationId,
          userId
        );
        if (other) {
          socket.emit("userPresence", {
            userId: other.id,
            online: isOnline(other.id),
            lastSeen: other.lastSeen,
          });
        }
      }
    );

    socket.on(
      "sendMessage",
      async ({
        conversationId,
        content,
      }: SendMessageDto & { userId?: string }) => {
        try {
          const message = await chatService.sendMessage(
            { conversationId, content },
            userId
          );
          await chatService.updateConversationLastMessage(
            conversationId,
            message.id
          );
          io.to(conversationId).emit("receiveMessage", message);
          logger.info(
            `Message sent in conversation ${conversationId} by user ${userId}`
          );
        } catch (err) {
          logger.error("Error sending message:", err);
        }
      }
    );

    const handleDisconnect = async (reason: string) => {
      logger.info(`Socket ${socket.id} disconnected – ${reason}`);

      removeOnline(userId, socket.id);

      if (!onlineUsers.has(userId)) {
        // update DB
        await prisma.user.update({
          where: { id: userId },
          data: { lastSeen: new Date() },
        });

        // tell every conversation the user left
        const convs = await chatService.getUserConversationIds(userId);
        for (const convId of convs) {
          await broadcastPresenceToConversation(io, convId, userId, false);
        }
      }
    };

    socket.on("disconnect", () => handleDisconnect("client disconnect"));
    socket.on("logout", () => handleDisconnect("logout"));
  });
}

// import { Server, Socket } from "socket.io";
// import logger from "../../../middlewares/logger.middleware";
// import { SendMessageDto } from "../dtos/chat.dto";
// import { ChatService } from "../services/chat.service";

// const chatService = new ChatService();

// export function setupSocket(io: Server) {
//   io.on("connection", (socket: Socket) => {
//     logger.info(`User connected: ${socket.id}`);

//     socket.on("joinConversation", ({ conversationId, userId }) => {
//       socket.join(conversationId);
//       logger.info(`User ${userId} joined conversation ${conversationId}`);
//     });

//     socket.on(
//       "sendMessage",
//       async ({
//         conversationId,
//         userId,
//         content,
//       }: SendMessageDto & { userId: string }) => {
//         try {
//           const message = await chatService.sendMessage(
//             { conversationId, content },
//             userId
//           );
//           await chatService.updateConversationLastMessage(
//             conversationId,
//             message.id
//           );
//           io.to(conversationId).emit("receiveMessage", message);
//           logger.info(
//             `Message sent in conversation ${conversationId} by user ${userId}`
//           );
//         } catch (err) {
//           logger.error("Error sending message:", err);
//         }
//       }
//     );

//     socket.on("disconnect", () => {
//       logger.info(`User disconnected: ${socket.id}`);
//     });
//   });
// }
