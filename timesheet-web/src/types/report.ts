// ==============================================================================
// TYPE DEFINITION: REPORT & SUMMARY RECAPITULATION
// Mirrored from TimesheetSummaryResponse.java
// ==============================================================================

import type { Timesheet } from './timesheet';

export interface TimesheetSummaryResponse {
  totalDurationMinutes: number;
  totalDurationFormatted: string;
  totalEntries: number;
  entries: Timesheet[];
}

export interface ReportFilterParams {
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string;   // YYYY-MM-DD
  projectId?: number;
  userId?: number;
}
