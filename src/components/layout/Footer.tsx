
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const Footer = () => {
  const { user } = useAuth();
  
  return (
    <footer className="bg-white py-12 border-t border-gray-100">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="text-xl font-bold text-primary flex items-center mb-4">
              <span className="inline-block mr-2 bg-primary text-white w-8 h-8 rounded-md flex items-center justify-center">
                GP
              </span>
              <span>SamaGP</span>
            </Link>
            <p className="text-muted-foreground text-sm mt-4">
              La solution simple et efficace pour vos envois de colis internationaux.
            </p>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Navigation</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/search" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Rechercher un GP
                </Link>
              </li>
              {user ? (
                <>
                  <li>
                    <Link to="/profile" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      Mon profil
                    </Link>
                  </li>
                  {user.userType === 'GP' && (
                    <li>
                      <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        Tableau de bord
                      </Link>
                    </li>
                  )}
                  {user.userType === 'Expéditeur' && (
                    <li>
                      <Link to="/reservations" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        Mes réservations
                      </Link>
                    </li>
                  )}
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      Connexion
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      Inscription
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Informations</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/conditions" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Conditions d'utilisation
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Politique de confidentialité
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Contact</h3>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground">
                contact@samagp.com
              </li>
              <li className="text-sm text-muted-foreground">
                +33 1 23 45 67 89
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-6 border-t border-gray-100 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} SamaGP. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
