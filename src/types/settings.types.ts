export type { LanguageEnum, UserSettings, PatchedUserSettings, ChangePassword } from './openapi.types';

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}
