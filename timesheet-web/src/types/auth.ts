// ==============================================================================
// TYPE DEFINITION: AUTHENTICATION & USER MANAGEMENT
// Mirrored 100% from backend Spring Boot DTOs (Role.java, UserResponse.java, etc.)
// ==============================================================================

export type Role = 'ADMIN' | 'USER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface UserCreateRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface UserUpdateRequest {
  name: string;
  role: Role;
  active: boolean;
}

export interface UserStatusUpdateRequest {
  active: boolean;
}
