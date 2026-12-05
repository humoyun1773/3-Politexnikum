import type { ChatMessage as ApiChatMessage } from './openapi.types';

/** Optional presentation fields returned by the API implementation. */
export interface ChatMessage extends ApiChatMessage {
  avatar?: string;
  is_me?: boolean;
}

export interface SendChatMessagePayload {
  text: string;
}

export const isChatMessageMine = (msg: ChatMessage, currentUserId?: number): boolean => {
  if (msg.is_me === true || msg.is_mine === true) return true;
  if (typeof msg.is_mine === 'string') {
    const normalized = msg.is_mine.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  }
  return Boolean(currentUserId && msg.sender && msg.sender === currentUserId);
};
