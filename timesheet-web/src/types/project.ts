// ==============================================================================
// TYPE DEFINITION: PROJECT
// Mirrored from ProjectResponse.java & projects table
// ==============================================================================

export interface Project {
  id: number;
  code: string;
  name: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectCreateRequest {
  code: string;
  name: string;
}

export interface ProjectUpdateRequest {
  name: string;
  active?: boolean;
}
