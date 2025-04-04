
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
      console.log('Login request with data:', { email: data.email });
      const response = await fetchApi('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      
      // Vérification que la réponse contient un objet user valide
      if (!response) {
        console.error('Empty login response received');
        throw new Error('Réponse de connexion vide');
      }
      
      if (!response.user) {
        console.error('Invalid login response (missing user):', response);
        throw new Error('Réponse de connexion invalide (utilisateur manquant)');
      }
      
      console.log('Login successful for user:', response.user.name);
      return response;
    } catch (error) {
      console.error('Login request failed:', error);
      throw error;
    }
  },
  
  // Inscription utilisateur
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    try {
      const response = await fetchApi('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      
      // Vérification que la réponse contient un objet user valide
      if (!response || !response.user) {
        console.error('Invalid register response:', response);
        throw new Error('Réponse d\'inscription invalide');
      }
      
      return response;
    } catch (error) {
      console.error('Register request failed:', error);
      throw error;
    }
  },
  
  // Récupérer le profil utilisateur
  getUserProfile: async (userId: string): Promise<User> => {
    try {
      const response = await fetchApi(`/api/users/${userId}`);
      if (!response) {
        throw new Error('Profil utilisateur non trouvé');
      }
      return response;
    } catch (error) {
      console.error('Get user profile failed:', error);
      throw error;
    }
  },
  
  // Mettre à jour le profil utilisateur
  updateUserProfile: async (userId: string, data: Partial<User>): Promise<User> => {
    try {
      const response = await fetchApi(`/api/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
      if (!response) {
        throw new Error('Mise à jour du profil échouée');
      }
      return response;
    } catch (error) {
      console.error('Update user profile failed:', error);
      throw error;
    }
  }
};
