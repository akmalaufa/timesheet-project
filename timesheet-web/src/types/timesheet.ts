// ==============================================================================
// TYPE DEFINITION: TIMESHEET MANAGEMENT
// Mirrored from TimesheetResponse.java & TimesheetCreateRequest.java
// ==============================================================================

export interface Timesheet {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  projectId: number;
  projectCode: string;
  projectName: string;
  workDate: string; // Format ISO: YYYY-MM-DD
  activity: string;
  durationMinutes: number;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimesheetCreateRequest {
  projectId: number;
  workDate: string; // YYYY-MM-DD
  activity: string;
  durationMinutes: number;
  notes?: string;
}

export interface TimesheetUpdateRequest {
  projectId: number;
  workDate: string; // YYYY-MM-DD
  activity: string;
  durationMinutes: number;
  notes?: string;
}
