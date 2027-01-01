import { fetchApi } from '@/api/config';

// Android propose l'installation très tôt : on garde l'événement pour le bouton
interface InstallEvent extends Event { prompt: () => Promise<void> }
let installEvent: InstallEvent | null = null;

export const startPwa = () => {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event as InstallEvent;
    window.dispatchEvent(new Event('samagp-installable'));
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(error => console.error('Service worker:', error));
  }
};

export const canInstall = () => !!installEvent;
export const install = async () => {
  await installEvent?.prompt();
  installEvent = null;
};

export const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches;
export const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const toBytes = (base64: string) =>
  Uint8Array.from(atob(base64.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

// Abonne cet appareil au compte connecté ; renvoie false si le serveur n'a pas de clés
export const subscribePush = async (): Promise<boolean> => {
  if (!pushSupported() || Notification.permission !== 'granted') return false;
  const { publicKey } = await fetchApi('/api/push/key');
  if (!publicKey) return false;
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription()
    ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(publicKey) });
  await fetchApi('/api/push/subscribe', { method: 'POST', body: JSON.stringify({ endpoint: subscription.endpoint }) });
  return true;
};

// À la déconnexion, cet appareil ne doit plus être prévenu
export const unsubscribePush = async () => {
  if (!pushSupported()) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  await fetchApi('/api/push/unsubscribe', { method: 'POST', body: JSON.stringify({ endpoint: subscription.endpoint }) });
};
