import React, { useEffect, useState } from 'react';
import { Bell, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { canInstall, install, isInstalled, isIos, pushSupported, subscribePush } from '@/lib/pwa';

// Installation sur le téléphone et notifications ; disparaît quand tout est fait
const AppSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [installable, setInstallable] = useState(canInstall());
  const [permission, setPermission] = useState(pushSupported() ? Notification.permission : 'denied');

  useEffect(() => {
    const ready = () => setInstallable(true);
    window.addEventListener('samagp-installable', ready);
    return () => window.removeEventListener('samagp-installable', ready);
  }, []);

  // Déjà autorisé : l'appareil est rattaché au compte connecté
  useEffect(() => {
    if (user) subscribePush().catch(error => console.error('Push:', error));
  }, [user]);

  if (!user) return null;
  const iosHint = isIos() && !isInstalled();
  const askPush = permission === 'default';
  if (!installable && !iosHint && !askPush) return null;

  const enable = async () => {
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result !== 'granted') return;
    try {
      const done = await subscribePush();
      toast(done
        ? { title: 'Notifications activées' }
        : { title: 'Pas encore disponible', description: 'Le serveur n\'est pas configuré pour les notifications' });
    } catch (error) {
      console.error('Push:', error);
      toast({ title: 'Erreur', description: 'Impossible d\'activer les notifications', variant: 'destructive' });
    }
  };

  return (
    <div className="container mx-auto px-4 mb-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 shadow-sm">
        {installable && (
          <Button size="sm" variant="outline" onClick={async () => { await install(); setInstallable(false); }}>
            <Download className="mr-2 h-4 w-4" />Installer l'application
          </Button>
        )}
        {askPush && (
          <Button size="sm" variant="outline" onClick={enable}>
            <Bell className="mr-2 h-4 w-4" />Activer les notifications
          </Button>
        )}
        {iosHint && (
          <p className="text-xs text-muted-foreground">
            Sur iPhone : touchez Partager, puis « Sur l'écran d'accueil », pour installer Sama GP et recevoir les notifications.
          </p>
        )}
      </div>
    </div>
  );
};

export default AppSettings;
