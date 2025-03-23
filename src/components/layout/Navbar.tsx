
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, notifications } = useAuth();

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
    navigate('/');
  };

  return (
    <header
      className={cn(
        'fixed top-0 w-full z-50 transition-all duration-300',
        isScrolled 
          ? 'py-2 bg-white/90 backdrop-blur-md shadow-sm'
          : 'py-4 bg-transparent'
      )}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link 
          to="/" 
          className="text-xl md:text-2xl font-bold text-primary flex items-center"
        >
          <span className="inline-block mr-2 bg-primary text-white w-8 h-8 rounded-md flex items-center justify-center">
            SE
          </span>
          <span className="hidden sm:inline">SendEasy</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          {user ? (
            <>
              <Link to="/search" className="font-medium link-hover">
                Rechercher
              </Link>
              <Link to="/reservations" className="font-medium link-hover">
                Mes réservations
              </Link>
              {user.userType === 'GP' && (
                <Link to="/dashboard" className="font-medium link-hover">
                  Tableau de bord
                </Link>
              )}
              
              {/* Notifications */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {notifications && notifications.length > 0 && (
                      <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-primary animate-pulse" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {notifications && notifications.length > 0 ? (
                    notifications.map((notification, index) => (
                      <DropdownMenuItem key={index} className="py-2 px-4 cursor-pointer">
                        <div>
                          <p className="font-medium">{notification.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {notification.message}
                          </p>
                        </div>
                      </DropdownMenuItem>
                    ))
                  ) : (
                    <DropdownMenuItem disabled>
                      Aucune notification
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              
              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user.firstName} {user.lastName}</DropdownMenuLabel>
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

        {/* Mobile Menu Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </Button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-50 bg-white py-4 px-6 animate-slide-right md:hidden">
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
                {user.userType === 'GP' && (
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
                
                {/* Notifications for mobile */}
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="font-medium mb-2">Notifications</h3>
                  <div className="max-h-48 overflow-y-auto">
                    {notifications && notifications.length > 0 ? (
                      notifications.map((notification, index) => (
                        <div key={index} className="py-2 px-4 my-2 bg-secondary rounded-md">
                          <p className="font-medium">{notification.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {notification.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground py-2">
                        Aucune notification
                      </p>
                    )}
                  </div>
                </div>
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
