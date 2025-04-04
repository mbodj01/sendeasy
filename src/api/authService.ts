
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

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors: any | null;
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
      }) as ApiResponse<User>;
      
      // Vérification que la réponse est un succès et contient des données
      if (!response) {
        console.error('Empty login response received');
        throw new Error('Réponse de connexion vide');
      }
      
      console.log('Full API response structure:', response);
      
      if (!response.success) {
        console.error('Login failed with message:', response.message);
        throw new Error(response.message || 'Échec de la connexion');
      }
      
      if (!response.data) {
        console.error('Login response missing user data:', response);
        throw new Error('Données utilisateur manquantes dans la réponse');
      }
      
      // Construire l'objet de réponse d'authentification
      const authResponse: AuthResponse = {
        user: response.data,
        // Ajouter le token si présent dans la réponse
      };
      
      console.log('Login successful for user:', authResponse.user.name);
      return authResponse;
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
      }) as ApiResponse<User>;
      
      // Vérification que la réponse est un succès et contient des données
      if (!response || !response.success || !response.data) {
        console.error('Invalid register response:', response);
        throw new Error(response.message || 'Réponse d\'inscription invalide');
      }
      
      return {
        user: response.data
      };
    } catch (error) {
      console.error('Register request failed:', error);
      throw error;
    }
  },
  
  // Récupérer le profil utilisateur
  getUserProfile: async (userId: string): Promise<User> => {
    try {
      const response = await fetchApi(`/api/users/${userId}`) as ApiResponse<User>;
      if (!response || !response.success || !response.data) {
        throw new Error(response.message || 'Profil utilisateur non trouvé');
      }
      return response.data;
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
      }) as ApiResponse<User>;
      
      if (!response || !response.success || !response.data) {
        throw new Error(response.message || 'Mise à jour du profil échouée');
      }
      return response.data;
    } catch (error) {
      console.error('Update user profile failed:', error);
      throw error;
    }
  }
};
