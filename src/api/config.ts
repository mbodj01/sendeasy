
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
  const user = localStorage.getItem('user');
  if (user) {
    const parsedUser = JSON.parse(user);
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
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};
