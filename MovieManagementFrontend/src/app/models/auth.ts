export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: {
    id: number;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: string;
  createdAt?: string;
}
