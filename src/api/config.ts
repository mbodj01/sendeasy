
// Configuration de l'API
export const API_BASE_URL = 'http://localhost:8080';

// Fonction utilitaire pour les appels API
export const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Si des headers sont fournis, on les utilise, sinon on initialise avec application/json
  if (!options.headers) {
    options.headers = {
      'Content-Type': 'application/json',
    };
  }
  
  // Récupération du token d'authentification depuis le localStorage
  const userString = localStorage.getItem('user');
  if (userString && userString !== "undefined") {
    try {
      const parsedUser = JSON.parse(userString);
      // Note: Cette partie est commentée car Spring Security n'est pas encore implémenté
      // Décommentez cette partie une fois Spring Security en place
      /* 
      if (parsedUser.token) {
        options.headers = {
          ...options.headers,
          'Authorization': `Bearer ${parsedUser.token}`,
        };
      }
      */
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      // Continue without the authentication header
    }
  }
  
  try {
    const response = await fetch(url, options);
    
    // Si la réponse n'est pas ok, on lance une erreur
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
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};
