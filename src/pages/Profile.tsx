
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth, User } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, User as UserIcon } from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { authService } from '@/api/authService';

const ProfilePage = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Redirect if not logged in
  if (!user && !loading) {
    return <Navigate to="/login" replace />;
  }
  
  // Fetch user profile data
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;
      
      setLoadingProfile(true);
      try {
        // Essayer de récupérer le profil depuis l'API
        const profile = await authService.getUserProfile(user.id);
        setUserProfile(profile);
      } catch (error) {
        console.error('Error fetching user profile:', error);
        // Si échec, utiliser les données de l'utilisateur connecté
        setUserProfile(user);
        toast({
          title: "Information",
          description: "Utilisation des données utilisateur locales"
        });
      } finally {
        setLoadingProfile(false);
      }
    };
    
    fetchUserProfile();
  }, [user, toast]);

  // Define form schema
  const formSchema = z.object({
    firstName: z.string().min(2, {
      message: "Le prénom doit contenir au moins 2 caractères."
    }),
    lastName: z.string().min(2, {
      message: "Le nom doit contenir au moins 2 caractères."
    }),
    email: z.string().email({
      message: "Veuillez entrer une adresse email valide."
    }),
    phone: z.string().min(10, {
      message: "Le numéro de téléphone doit contenir au moins 10 caractères."
    })
  });

  // Initialize form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: userProfile?.firstName || user?.firstName || "",
      lastName: userProfile?.lastName || user?.lastName || "",
      email: userProfile?.email || user?.email || "",
      phone: userProfile?.phone || user?.phone || "",
    },
    // Important: update form values when userProfile changes
    values: {
      firstName: userProfile?.firstName || user?.firstName || "",
      lastName: userProfile?.lastName || user?.lastName || "",
      email: userProfile?.email || user?.email || "",
      phone: userProfile?.phone || user?.phone || "",
    }
  });

  // Handler for form submission
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) return;
    
    setIsSubmitting(true);

    try {
      // Mettre à jour le profil via l'API
      const updatedUser = await authService.updateUserProfile(user.id, values);
      
      // Mettre à jour les données locales
      setUserProfile(updatedUser);
      
      // Mettre à jour dans le localStorage
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        const updatedStoredUser = {
          ...parsedUser,
          ...values
        };
        localStorage.setItem('user', JSON.stringify(updatedStoredUser));
      }
      
      toast({
        title: "Profil mis à jour",
        description: "Vos informations ont été mises à jour avec succès."
      });
      
      setIsEditing(false);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour votre profil.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enable editing mode
  const handleEdit = () => {
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    form.reset({
      firstName: userProfile?.firstName || user?.firstName || "",
      lastName: userProfile?.lastName || user?.lastName || "",
      email: userProfile?.email || user?.email || "",
      phone: userProfile?.phone || user?.phone || "",
    });
    setIsEditing(false);
  };

  if (loading || loadingProfile) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Mon profil</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="glass w-full">
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
                <CardDescription>
                  Gérez vos informations personnelles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Prénom</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                disabled={!isEditing || isSubmitting} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                disabled={!isEditing || isSubmitting} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="email"
                              disabled={!isEditing || isSubmitting} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Téléphone</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              disabled={!isEditing || isSubmitting} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex justify-end gap-2 pt-2">
                      {isEditing ? (
                        <>
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={handleCancel}
                            disabled={isSubmitting}
                          >
                            Annuler
                          </Button>
                          <Button 
                            type="submit"
                            disabled={isSubmitting}
                          >
                            {isSubmitting && (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Enregistrer
                          </Button>
                        </>
                      ) : (
                        <Button 
                          type="button" 
                          onClick={handleEdit}
                        >
                          Modifier
                        </Button>
                      )}
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
          
          <div className="lg:col-span-1">
            <Card className="glass w-full">
              <CardHeader>
                <CardTitle>Type de compte</CardTitle>
                <CardDescription>
                  Information sur votre compte
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center py-6">
                <div className="bg-primary/10 p-6 rounded-full mb-4">
                  <UserIcon className="h-12 w-12 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{userProfile?.firstName || user?.firstName} {userProfile?.lastName || user?.lastName}</h3>
                <p className="text-muted-foreground mb-4">{userProfile?.email || user?.email}</p>
                <div className="bg-primary/20 text-primary font-medium rounded-full px-4 py-1">
                  {userProfile?.userType || user?.userType}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default ProfilePage;
