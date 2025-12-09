export interface CreateConversationDto {
  participantIds: string[];
}

export interface SendMessageDto {
  conversationId: string;
  content: string;
}

export interface UserPresenceDto {
  id: string;
  firstname: string;
  email: string;
  lastSeen: Date | null;
}
