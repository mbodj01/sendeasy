import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import NotificationBell from './NotificationBell';
import { LogOut, Menu, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Track scroll for navbar styling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on location change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/'); // Redirect to home page after logout
  };

  return (
    <header
      className={cn(
        'fixed top-0 w-full z-50 transition-all duration-300',
        isScrolled || mobileMenuOpen ? 'py-2 bg-white shadow-sm' : 'py-4 bg-transparent'
      )}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        <Link 
          to="/" 
          className="text-xl md:text-2xl font-bold text-primary flex items-center"
        >
          <img src="/samagp-logo.svg" alt="SamaGP" className="h-10 md:h-12 w-auto" />
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          {user ? (
            <>
              <Link to="/search" className="font-medium link-hover">
                Rechercher
              </Link>
              <Link to="/reservations" className="font-medium link-hover">
                Mes réservations
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="font-medium link-hover">
                  Administration
                </Link>
              )}
              {user.role === 'GP' && (
                <Link to="/dashboard" className="font-medium link-hover">
                  Tableau de bord
                </Link>
              )}
              
              <NotificationBell />
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                  <DropdownMenuLabel className="text-xs text-muted-foreground">
                    {user.email}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile">Mon profil</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Déconnexion</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link to="/login" className="font-medium link-hover">
                Connexion
              </Link>
              <Link to="/register">
                <Button>Inscription</Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
        {user && <NotificationBell />}
        <Button 
          variant="ghost" 
          size="icon" 
          aria-label="Menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto bg-white py-4 px-6 animate-slide-right md:hidden">
          <div className="flex flex-col space-y-6 pt-4">
            {user ? (
              <>
                <Link 
                  to="/search" 
                  className="text-lg py-2 border-b border-gray-100"
                >
                  Rechercher
                </Link>
                <Link 
                  to="/reservations" 
                  className="text-lg py-2 border-b border-gray-100"
                >
                  Mes réservations
                </Link>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="text-lg py-2 border-b border-gray-100">
                    Administration
                  </Link>
                )}
                {user.role === 'GP' && (
                  <Link 
                    to="/dashboard" 
                    className="text-lg py-2 border-b border-gray-100"
                  >
                    Tableau de bord
                  </Link>
                )}
                <Link 
                  to="/profile" 
                  className="text-lg py-2 border-b border-gray-100"
                >
                  Mon profil
                </Link>
                
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-lg py-6 px-0"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-5 w-5" />
                  <span>Déconnexion</span>
                </Button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="text-lg py-2 border-b border-gray-100"
                >
                  Connexion
                </Link>
                <Link to="/register">
                  <Button className="w-full mt-4">Inscription</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
