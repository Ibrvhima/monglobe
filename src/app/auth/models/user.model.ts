export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password: string; // en clair pour la démo (localStorage)
  role: UserRole;
  blocked: boolean;
  rememberMe?: boolean;
}

export interface AuthState {
  user: User | null;
  lastActivity: number;
  rememberMe: boolean;
}
