// Retient le voyage ouvert depuis un lien partagé, le temps de se connecter ou de s'inscrire
const KEY = 'redirectAfterLogin';

export const saveRedirect = (path: string) => {
  try { sessionStorage.setItem(KEY, path); } catch { /* stockage indisponible */ }
};

export const redirectTarget = () => {
  try {
    if (JSON.parse(localStorage.getItem('user') || '{}').role === 'ADMIN') return '/admin';
    return sessionStorage.getItem(KEY) || '/search';
  } catch { return '/search'; }
};

export const clearRedirect = () => {
  try { sessionStorage.removeItem(KEY); } catch { /* stockage indisponible */ }
};
