export interface User {
  id: number;
  name: string;
  email: string;
  role: 'chef_projet' | 'consultant';
  dailyRate: number;
  isActive?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
