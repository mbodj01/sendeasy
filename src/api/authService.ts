
import { fetchApi } from './config';
import { User } from '@/context/AuthContext';

// Interface pour les données d'authentification
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  userType: 'GP' | 'Expéditeur';
}

export interface AuthResponse {
  user: User;
  token?: string; // Pour quand Spring Security sera implémenté
}

// Service d'authentification
export const authService = {
  // Connexion utilisateur
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    return fetchApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  // Inscription utilisateur
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    return fetchApi('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  // Récupérer le profil utilisateur
  getUserProfile: async (userId: string): Promise<User> => {
    return fetchApi(`/api/users/${userId}`);
  },
  
  // Mettre à jour le profil utilisateur
  updateUserProfile: async (userId: string, data: Partial<User>): Promise<User> => {
    return fetchApi(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }
};
