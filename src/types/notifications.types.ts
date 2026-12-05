export type { CategoryEnum, Notification, PatchedNotification } from './openapi.types';

export interface NotificationFilterParams {
  unread?: number;
  category?: string;
}

export interface UnreadCountResponse {
  unread_count?: number;
  count?: number;
}
