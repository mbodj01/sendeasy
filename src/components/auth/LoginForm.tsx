
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!email || !password) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Utilisation du service d'authentification via le contexte
      await login(email, password);
      
      toast({
        title: "Connexion réussie",
        description: "Vous êtes maintenant connecté"
      });
      navigate('/search');
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = "Une erreur est survenue lors de la connexion";
      if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
      }
      toast({
        title: "Erreur de connexion",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-8 bg-white rounded-lg shadow-sm animate-scale-in">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold tracking-tight">Connexion</h2>
        <p className="text-sm text-muted-foreground mt-2">
          Entrez vos identifiants pour accéder à votre compte
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Adresse email</Label>
          <Input
            id="email"
            type="email"
            placeholder="exemple@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="w-full"
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Mot de passe</Label>
            <Link 
              to="/forgot-password" 
              className="text-xs text-primary hover:underline"
            >
              Mot de passe oublié?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="w-full"
          />
        </div>
        
        <Button 
          type="submit" 
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Connexion en cours...' : 'Se connecter'}
        </Button>
      </form>
      
      <div className="mt-6 text-center text-sm">
        <p className="text-muted-foreground">
          Pas encore de compte?{' '}
          <Link to="/register" className="text-primary font-medium hover:underline">
            S'inscrire
          </Link>
        </p>
      </div>
      
      {/* Demo account info */}
      <div className="mt-8 p-4 border border-muted rounded-md bg-secondary/50">
        <p className="text-xs text-muted-foreground mb-2 font-medium">Comptes de démonstration:</p>
        <div className="text-xs text-muted-foreground space-y-1">
          <p>
            <span className="font-medium">GP:</span> gp@example.com / password
          </p>
          <p>
            <span className="font-medium">Expéditeur:</span> expediteur@example.com / password
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
