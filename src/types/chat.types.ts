import type { ChatMessage as ApiChatMessage } from './openapi.types';

/** Optional presentation fields returned by the API implementation. */
export interface ChatMessage extends ApiChatMessage {
  avatar?: string;
  is_me?: boolean;
}

export interface SendChatMessagePayload {
  text: string;
}
