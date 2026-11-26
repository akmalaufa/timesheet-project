// ==============================================================================
// TYPE DEFINITION: API ERROR RESPONSE
// Mirrored from ErrorResponse.java (100% Bahasa Indonesia)
// ==============================================================================

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  errors?: Record<string, string>;
}
