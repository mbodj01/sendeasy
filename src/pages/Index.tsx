import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, Globe, Shield, ArrowDown, Star, MessageCircle, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const HomePage = () => {
  const { user } = useAuth();
  const section2Ref = useRef<HTMLElement>(null);
  
  const scrollToNextSection = () => {
    section2Ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in');
            entry.target.classList.add('opacity-100');
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.scroll-section').forEach((section) => {
      observer.observe(section);
      section.classList.add('opacity-0');
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <PageLayout withoutPadding>
      {/* Hero Section */}
      <section className="relative w-full min-h-screen flex items-center justify-center scroll-section section-hero">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />
        <div className="container mx-auto px-6 py-24 md:py-24">
          <div className="flex flex-col md:flex-row gap-16 items-center">
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tighter mb-8">
                Envoyez vos colis <br className="hidden md:inline" />
                <span className="text-primary">rapidement et simplement</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg mb-12">
                Trouvez un transporteur pour vos colis à prix abordable et
                suivez vos envois en temps réel.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mb-16">
                {user ? (
                  <Button asChild size="lg" className="group">
                    <Link to="/search">
                      Rechercher un GP
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg" className="group">
                      <Link to="/register">
                        Créer un compte
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                      <Link to="/login">Se connecter</Link>
                    </Button>
                  </>
                )}
              </div>
              <div className="flex justify-center md:justify-start">
                <Button 
                  variant="ghost" 
                  onClick={scrollToNextSection}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors animate-bounce"
                >
                  <span>Découvrir</span>
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 relative">
              <div className="relative w-full max-w-lg mx-auto">
                <div className="absolute -top-4 -right-4 w-72 h-72 bg-primary/10 rounded-full filter blur-3xl opacity-70" />
                <div className="absolute -bottom-8 -left-8 w-72 h-72 bg-primary/10 rounded-full filter blur-3xl opacity-70" />
                <div className="w-full sm:aspect-square relative bg-white rounded-2xl shadow-xl p-6 z-10 glass">
                  <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <img src="/samagp-icone.svg" alt="" className="w-10 h-10" />
                        <span className="font-medium">SamaGP</span>
                      </div>
                      <div className="text-sm font-medium text-primary px-3 py-1 rounded-full bg-primary/10">
                        Réservation
                      </div>
                    </div>
                    <div className="border-b border-gray-100 pb-4">
                      <h3 className="text-lg font-semibold mb-1">Paris → Abidjan</h3>
                      <p className="text-sm text-muted-foreground">
                        Départ le {format(new Date(), 'd MMMM yyyy', { locale: fr })}
                      </p>
                    </div>
                    <div className="py-4 border-b border-gray-100">
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Prix/kg</p>
                          <p className="font-medium">5 000 F</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Disponible</p>
                          <p className="font-medium">12kg</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Date</p>
                          <p className="font-medium">{format(new Date(), 'd MMM', { locale: fr })}</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-auto pt-4 flex justify-end">
                      <Button size="sm">Réserver</Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - "Comment ça marche" */}
      <section ref={section2Ref} className="min-h-screen flex items-center bg-secondary/50 scroll-section section-features py-12">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold mb-8">Comment ça marche</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg mb-16">
              SamaGP simplifie l'envoi de colis internationaux en mettant en relation
              expéditeurs et voyageurs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                delay={index * 100}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section - "Ils nous font confiance" */}
      <section className="min-h-screen flex items-center scroll-section section-testimonials py-12">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold mb-8">Ils nous font confiance</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg mb-16">
              Découvrez les témoignages de nos utilisateurs satisfaits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard key={index} {...testimonial} delay={index * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - "Prêt à simplifier l'envoi de vos colis" */}
      <section className="min-h-screen flex items-center bg-primary/5 relative overflow-hidden scroll-section section-cta py-12">
        <div className="absolute inset-0 bg-grid-white/5 bg-[size:20px_20px] pointer-events-none" />
        <div className="container mx-auto px-6 relative">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-10">
              Prêt à simplifier vos envois de colis?
            </h2>
            <p className="text-lg text-muted-foreground mb-14 max-w-2xl mx-auto">
              Rejoignez notre plateforme aujourd'hui et découvrez une nouvelle façon d'envoyer vos colis à l'international.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              {user ? (
                <Button asChild size="lg" className="group">
                  <Link to="/search">
                    Rechercher un GP
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg" className="group">
                    <Link to="/register">
                      Créer un compte
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/login">Se connecter</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

const FeatureCard = ({ icon: Icon, title, description, delay }: {
  icon: React.ElementType;
  title: string;
  description: string;
  delay: number;
}) => (
  <div 
    className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center text-center transform hover:-translate-y-1"
    style={{ 
      animationDelay: `${delay}ms`,
      opacity: 0,
      animation: 'fade-in 0.5s ease-out forwards'
    }}
  >
    <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
      <Icon className="h-8 w-8 text-primary" />
    </div>
    <h3 className="text-xl font-semibold mb-6">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

const TestimonialCard = ({ 
  name, 
  role, 
  message, 
  delay 
}: {
  name: string;
  role: string;
  message: string;
  delay: number;
}) => (
  <div 
    className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 h-full transform hover:-translate-y-1"
    style={{ 
      animationDelay: `${delay}ms`,
      opacity: 0,
      animation: 'fade-in 0.5s ease-out forwards'
    }}
  >
    <div className="flex items-center mb-8">
      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium mr-4">
        {name.charAt(0)}
      </div>
      <div>
        <h4 className="font-medium text-lg">{name}</h4>
        <p className="text-sm text-muted-foreground">{role}</p>
      </div>
    </div>
    <p className="text-muted-foreground leading-relaxed">{message}</p>
  </div>
);

const features = [
  {
    icon: Package,
    title: "Envoyez vos colis",
    description: "Créez votre compte expéditeur, trouvez un GP disponible et réservez l'espace dont vous avez besoin."
  },
  {
    icon: Globe,
    title: "Transportez des colis",
    description: "Devenez GP, indiquez votre destination et la capacité disponible, puis validez les demandes de réservation."
  },
  {
    icon: Shield,
    title: "En toute sécurité",
    description: "Notre plateforme sécurise les échanges entre GPs et expéditeurs pour une expérience sans souci."
  }
];

const testimonials = [
  {
    name: "Sophie Durand",
    role: "Expéditeur",
    message: "Grâce à SamaGP, j'ai pu envoyer un colis urgent à ma famille au Sénégal en seulement 3 jours, à un prix très abordable!"
  },
  {
    name: "Thomas Lefèvre",
    role: "Grand Public",
    message: "En tant que GP, je peux rentabiliser mes voyages tout en aidant d'autres personnes. L'interface est vraiment simple à utiliser."
  },
  {
    name: "Aminata Diallo",
    role: "Expéditeur",
    message: "J'envoie régulièrement des colis à ma famille en Côte d'Ivoire. SamaGP a révolutionné ma façon d'expédier mes colis."
  }
];

export default HomePage;
