import type { Assignment as ApiAssignment, KindEnum, Submission } from './openapi.types';

export type { KindEnum, Submission };

/** Optional fields returned by the API implementation but omitted from the published schema. */
export interface Assignment extends ApiAssignment {
  description?: string;
  max_score?: number;
  submission?: Submission | null;
}

export interface AssignmentSubmitPayload {
  file?: File;
  comment?: string;
}

/** The API exposes this read-only value as a string (for example, "true") or boolean. */
export const isAssignmentSubmitted = (assignment: { submitted: string | boolean }): boolean =>
  assignment.submitted === true ||
  assignment.submitted === 'true' ||
  assignment.submitted === '1' ||
  assignment.submitted === 'yes' ||
  String(assignment.submitted).toLowerCase() === 'ha';
