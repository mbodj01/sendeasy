
// Configuration de l'API
// En ligne : VITE_API_URL = adresse de l'API. En local (vide), Vite relaie /api
// (fonctionne sur ordinateur, sur téléphone et à travers un tunnel)
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

// Fonction utilitaire pour les appels API
export const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  console.log('API Request to:', url);
  
  // Token envoyé avec chaque appel, sauf connexion et inscription
  const isAuthCall = endpoint.startsWith('/api/auth/');
  const token = localStorage.getItem('token');
  options.headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    ...(token && !isAuthCall ? { Authorization: `Bearer ${token}` } : {}),
  };
  
  try {
    console.log('API Request options:', {
      method: options.method || 'GET',
      bodyLength: options.body ? (options.body as string).length : 0
    });
    
    const response = await fetch(url, options);
    console.log('API Response status:', response.status);
    
    // Si la réponse n'est pas ok, on lance une erreur
    // Session expirée : on repart de la page de connexion
    if (response.status === 401 && !isAuthCall) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Session expirée, reconnectez-vous');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: `Erreur ${response.status}: ${response.statusText}`
      }));
      throw new Error(errorData.message || `Erreur ${response.status}: ${response.statusText}`);
    }
    
    // Pour les méthodes qui ne retournent pas de contenu
    if (response.status === 204) {
      return null;
    }
    
    // Vérifie si la réponse contient du contenu avant de parser
    const text = await response.text();
    if (!text) {
      console.log('Empty response received');
      return null;
    }
    
    try {
      const jsonData = JSON.parse(text);
      console.log('API Response data structure:', Object.keys(jsonData));
      return jsonData;
    } catch (error) {
      console.error('Error parsing JSON response:', error, 'Raw response:', text);
      throw new Error('Erreur lors du traitement de la réponse du serveur');
    }
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};
