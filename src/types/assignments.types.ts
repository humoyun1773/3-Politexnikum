import type { Assignment as ApiAssignment, KindEnum } from './openapi.types';

export type { KindEnum };

/** Optional fields returned by the API implementation but omitted from the published schema. */
export interface Assignment extends ApiAssignment {
  description?: string;
  max_score?: number;
}

export interface AssignmentSubmitPayload {
  file_url?: string;
  note?: string;
  file?: File;
}

/** The API exposes this read-only value as a string (for example, "true"). */
export const isAssignmentSubmitted = (assignment: { submitted: string }): boolean =>
  assignment.submitted === 'true' || assignment.submitted === '1' || assignment.submitted === 'yes';
