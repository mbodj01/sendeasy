
import { fetchApi } from './config';
import { User } from '@/types';

// Interface pour les données d'authentification
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'GP' | 'EXPEDITEUR';
}

export interface AuthResponse {
  user: User;
  token?: string; // Pour quand Spring Security sera implémenté
}

// Service d'authentification
export const authService = {
  // Connexion utilisateur
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    try {
      return await fetchApi('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Login request failed:', error);
      throw error;
    }
  },
  
  // Inscription utilisateur
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    try {
      return await fetchApi('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Register request failed:', error);
      throw error;
    }
  },
  
  // Récupérer le profil utilisateur
  getUserProfile: async (userId: string): Promise<User> => {
    try {
      return await fetchApi(`/api/users/${userId}`);
    } catch (error) {
      console.error('Get user profile failed:', error);
      throw error;
    }
  },
  
  // Mettre à jour le profil utilisateur
  updateUserProfile: async (userId: string, data: Partial<User>): Promise<User> => {
    try {
      return await fetchApi(`/api/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Update user profile failed:', error);
      throw error;
    }
  }
};
