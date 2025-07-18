'use client';

import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import Toast from '../components/Toast';

export default function CreativeAuth() {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [redirectTimer, setRedirectTimer] = useState<NodeJS.Timeout | null>(null);
  const router = useRouter();

  // Champs inscription
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [sexe, setSexe] = useState('homme');

  // Champs communs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Erreurs par champ
  const [errors, setErrors] = useState<{
    nom?: string;
    prenom?: string;
    email?: string;
    password?: string;
    telephone?: string;
    general?: string;
  }>({});

  // Fonction de validation des champs
  const validateFields = (): boolean => {
    const newErrors: typeof errors = {};

    if (activeTab === 'signup') {
      // Validation nom
      if (!nom.trim()) {
        newErrors.nom = 'Le nom est requis';
      } else if (nom.trim().length < 2) {
        newErrors.nom = 'Le nom doit contenir au moins 2 caractères';
      }

      // Validation prénom
      if (!prenom.trim()) {
        newErrors.prenom = 'Le prénom est requis';
      } else if (prenom.trim().length < 2) {
        newErrors.prenom = 'Le prénom doit contenir au moins 2 caractères';
      }

      // Validation téléphone
      if (!telephone.trim()) {
        newErrors.telephone = 'Le téléphone est requis';
      } else if (!/^[0-9\s\-\+\(\)]{8,}$/.test(telephone.trim())) {
        newErrors.telephone = 'Format de téléphone invalide';
      }
    }

    // Validation email
    if (!email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Format d\'email invalide';
    }

    // Validation mot de passe
    if (!password) {
      newErrors.password = 'Le mot de passe est requis';
    } else if (activeTab === 'signup' && password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage('');

    // Validation côté client
    if (!validateFields()) {
      return;
    }

    setLoading(true);

    try {
      if (activeTab === 'signin') {
        // Connexion
        const result = await signIn('credentials', {
          email: email.trim(),
          password,
          redirect: false,
        });

        if (result?.error) {
          setErrors({ general: 'Email ou mot de passe incorrect' });
        } else {
          // Récupérer la session pour obtenir le rôle de l'utilisateur
          const { getSession } = await import('next-auth/react');
          const session = await getSession();
          
          // Rediriger selon le rôle
          if (session?.user && (session.user as any).role === 'admin') {
            router.push('/admin');
          } else {
            router.push('/user');
          }
        }
      } else {
        // Inscription
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nom: nom.trim(),
            prenom: prenom.trim(),
            email: email.trim(),
            password,
            telephone: telephone.trim(),
            sexe,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setErrors({ general: data.error || 'Erreur lors de l\'inscription' });
        } else {
          // Afficher le toast de succès
          setToastMessage('Inscription réussie ! Redirection vers la connexion...');
          setShowToast(true);
          
          // Réinitialiser seulement les champs spécifiques à l'inscription
          // On garde email et password pour faciliter la connexion
          setNom('');
          setPrenom('');
          setTelephone('');
          setSexe('homme');
          
          // Redirection automatique vers l'onglet connexion après 2 secondes
          const timer = setTimeout(() => {
            handleTabChange('signin');
            setShowToast(false);
            setSuccessMessage('Inscription réussie ! Vous pouvez maintenant vous connecter.');
          }, 2000);
          
          setRedirectTimer(timer);
        }
      }
    } catch (error) {
      console.error('Erreur:', error);
      setErrors({ general: 'Une erreur est survenue. Veuillez réessayer.' });
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour changer d'onglet
  const handleTabChange = (tab: 'signin' | 'signup') => {
    setActiveTab(tab);
    setErrors({}); // Réinitialiser les erreurs
    setSuccessMessage(''); // Réinitialiser le message de succès
  };

  // Nettoyage du timer au démontage du composant
  useEffect(() => {
    return () => {
      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, [redirectTimer]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 px-4 relative overflow-hidden">
      {/* Toast de succès */}
      {showToast && (
        <Toast
          message={toastMessage}
          type="success"
          duration={5000}
          onClose={() => setShowToast(false)}
        />
      )}
      
      {/* Dégradé de fond supplémentaire pour plus de douceur */}
      <div className="absolute inset-0 bg-gradient-to-tr from-purple-100/60 via-violet-50/40 to-indigo-100/50"></div>
      <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-purple-50/30 to-violet-100/40"></div>
      
      {/* Icônes flottantes en arrière-plan */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Carnet */}
        <div className="absolute top-20 left-10 text-purple-200 animate-float-slow">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/>
          </svg>
        </div>

        {/* Crayon */}
        <div className="absolute top-32 right-16 text-indigo-200 animate-float-medium">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </div>

        {/* Document PDF */}
        <div className="absolute top-40 left-1/4 text-red-200 animate-float-fast">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v1h-1.5V7h3v1.5zM9 9.5h1v-1H9v1z"/>
          </svg>
        </div>

        {/* Note/Bloc-notes */}
        <div className="absolute bottom-40 left-20 text-yellow-200 animate-float-slow">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
          </svg>
        </div>

        {/* CV/Portfolio */}
        <div className="absolute top-60 right-24 text-green-200 animate-float-medium">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z M9,13V15H15V13H9M9,16V18H13V16H9Z"/>
          </svg>
        </div>

        {/* Graduation Cap */}
        <div className="absolute bottom-32 right-12 text-blue-200 animate-float-fast">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M5,13.18V17.18L12,21L19,17.18V13.18L12,17L5,13.18M12,3L1,9L12,15L21,11V17H23V9L12,3Z"/>
          </svg>
        </div>

        {/* Briefcase */}
        <div className="absolute top-16 right-32 text-purple-300 animate-float-slow">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10,2H14A2,2 0 0,1 16,4V6H20A2,2 0 0,1 22,8V19A2,2 0 0,1 20,21H4C2.89,21 2,20.1 2,19V8C2,6.89 2.89,6 4,6H8V4C8,2.89 8.89,2 10,2M14,6V4H10V6H14Z"/>
          </svg>
        </div>

        {/* Badge/Certification */}
        <div className="absolute bottom-20 left-1/3 text-indigo-300 animate-float-medium">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17,15.7V13A5,5 0 0,0 12,8A5,5 0 0,0 7,13V15.7L9,17V23L12,21L15,23V17L17,15.7M12,2A3,3 0 0,1 15,5A3,3 0 0,1 12,8A3,3 0 0,1 9,5A3,3 0 0,1 12,2Z"/>
          </svg>
        </div>

        {/* Calendar */}
        <div className="absolute top-72 left-12 text-pink-200 animate-float-fast">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9,10V12H7V10H9M13,10V12H11V10H13M17,10V12H15V10H17M19,3A2,2 0 0,1 21,5V19A2,2 0 0,1 19,21H5C3.89,21 3,20.1 3,19V5A2,2 0 0,1 5,3H6V1H8V3H16V1H18V3H19M19,19V8H5V19H19M9,14V16H7V14H9M13,14V16H11V14H13M17,14V16H15V14H17Z"/>
          </svg>
        </div>

        {/* Computer/Laptop */}
        <div className="absolute bottom-60 right-20 text-teal-200 animate-float-slow">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4,6H20V16H4M20,18A2,2 0 0,0 22,16V6C22,4.89 21.1,4 20,4H4C2.89,4 2,4.89 2,6V16A2,2 0 0,0 4,18H0V20H24V18H20Z"/>
          </svg>
        </div>

        {/* Star/Excellence */}
        <div className="absolute top-80 left-2/3 text-amber-200 animate-float-medium">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.46,13.97L5.82,21L12,17.27Z"/>
          </svg>
        </div>

        {/* Clock/Time */}
        <div className="absolute bottom-80 left-1/2 text-gray-300 animate-float-fast">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M16.2,16.2L11,13V7H12.5V12.2L17,14.7L16.2,16.2Z"/>
          </svg>
        </div>

        {/* Mail/Email */}
        <div className="absolute top-96 right-8 text-violet-200 animate-float-slow">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20,8L12,13L4,8V6L12,11L20,6M20,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V6C22,4.89 21.11,4 20,4Z"/>
          </svg>
        </div>

        {/* Lightbulb/Idée */}
        <div className="absolute top-44 left-8 text-yellow-300 animate-float-medium">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21Z"/>
          </svg>
        </div>

        {/* Target/Objectif */}
        <div className="absolute bottom-16 right-32 text-red-300 animate-float-fast">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10Z"/>
          </svg>
        </div>

        {/* Book/Livre */}
        <div className="absolute top-52 right-4 text-green-300 animate-float-slow">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19,2L14,6.5V17.5L19,13V2M6.5,5C4.55,5 2.45,5.4 1,6.5V21.16C1,21.41 1.25,21.66 1.5,21.66C1.6,21.66 1.65,21.59 1.75,21.59C3.1,20.94 5.05,20.5 6.5,20.5C8.45,20.5 10.55,20.9 12,22C13.35,21.15 15.8,20.5 17.5,20.5C19.15,20.5 20.85,20.81 22.25,21.56C22.35,21.61 22.4,21.66 22.5,21.66C22.75,21.66 23,21.41 23,21.16V6.5C22.4,6.05 21.75,5.75 21,5.5V19C19.9,18.65 18.7,18.5 17.5,18.5C15.8,18.5 13.35,19.15 12,20V6.5C10.55,5.4 8.45,5 6.5,5Z"/>
          </svg>
        </div>

        {/* Nouvelles icônes liées à l'emploi et au CV */}
        
        {/* Handshake/Entretien */}
        <div className="absolute top-28 left-1/2 text-cyan-200 animate-float-medium">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21.71,8.71C22.1,8.32 22.1,7.68 21.71,7.29L20.71,6.29C20.32,5.9 19.68,5.9 19.29,6.29L18.29,7.29L16.71,5.71C16.32,5.32 15.68,5.32 15.29,5.71L14.29,6.71C13.9,7.1 13.9,7.74 14.29,8.13L15.88,9.71L9.29,16.29C8.9,16.68 8.9,17.32 9.29,17.71L10.29,18.71C10.68,19.1 11.32,19.1 11.71,18.71L18.29,12.13L19.88,13.71C20.27,14.1 20.9,14.1 21.29,13.71L22.29,12.71C22.68,12.32 22.68,11.68 22.29,11.29L21.71,8.71Z"/>
          </svg>
        </div>

        {/* Réseau/Network */}
        <div className="absolute bottom-48 left-8 text-teal-300 animate-float-fast">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17,3A4,4 0 0,1 21,7A4,4 0 0,1 17,11A4,4 0 0,1 13,7A4,4 0 0,1 17,3M7,3A4,4 0 0,1 11,7A4,4 0 0,1 7,11A4,4 0 0,1 3,7A4,4 0 0,1 7,3M17,13A4,4 0 0,1 21,17A4,4 0 0,1 17,21A4,4 0 0,1 13,17A4,4 0 0,1 17,13M7,13A4,4 0 0,1 11,17A4,4 0 0,1 7,21A4,4 0 0,1 3,17A4,4 0 0,1 7,13M15,7H9V9H15V7M15,17H9V19H15V17Z"/>
          </svg>
        </div>

        {/* Entretien/Interview */}
        <div className="absolute top-88 right-36 text-indigo-300 animate-float-slow">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M11,7V9H13V7H11M11,11V17H13V11H11Z"/>
          </svg>
        </div>

        {/* Skills/Compétences */}
        <div className="absolute bottom-72 right-8 text-emerald-300 animate-float-medium">
          <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.5,16C19.5,16.8 18.8,17.5 18,17.5H16V19.5C16,20.3 15.3,21 14.5,21H9.5C8.7,21 8,20.3 8,19.5V17.5H6C5.2,17.5 4.5,16.8 4.5,16V11C4.5,10.2 5.2,9.5 6,9.5H8V7.5C8,6.7 8.7,6 9.5,6H14.5C15.3,6 16,6.7 16,7.5V9.5H18C18.8,9.5 19.5,10.2 19.5,11V16Z"/>
          </svg>
        </div>

        {/* Rocket/Innovation */}
        <div className="absolute top-64 left-4 text-pink-300 animate-float-fast">
          <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13.13,22.19L11.5,18.36C13.07,17.78 14.54,17 15.9,16.09L13.13,22.19M5.64,12.5L1.81,10.87L7.91,8.1C7,9.46 6.22,10.93 5.64,12.5M21.61,2.39C21.61,2.39 16.66,.269 11,5.93C8.81,8.12 7.5,10.53 6.65,12.64C6.37,13.39 6.56,14.21 7.11,14.77L9.24,16.89C9.79,17.45 10.61,17.63 11.36,17.35C13.5,16.53 15.88,15.19 18.07,13C23.73,7.34 21.61,2.39 21.61,2.39Z"/>
          </svg>
        </div>

        {/* Chart/Statistiques */}
        <div className="absolute bottom-28 right-40 text-purple-300 animate-float-slow">
          <svg width="29" height="29" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22,21H2V3H4V19H6V10H10V19H12V6H16V19H18V14H22V21Z"/>
          </svg>
        </div>

        {/* Heart/Passion */}
        <div className="absolute top-36 right-6 text-rose-300 animate-float-medium">
          <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z"/>
          </svg>
        </div>

        {/* Trophy/Réussite */}
        <div className="absolute bottom-56 left-16 text-amber-300 animate-float-fast">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7,15H9C9,16.08 10.37,17 12,17C13.63,17 15,16.08 15,15H17C17,17.21 14.76,19 12,19C9.24,19 7,17.21 7,15M12,13C14.76,13 17,11.21 17,9V7C17,4.79 14.76,3 12,3C9.24,3 7,4.79 7,7V9C7,11.21 9.24,13 12,13Z"/>
          </svg>
        </div>

        {/* Shield/Sécurité */}
        <div className="absolute top-76 left-24 text-emerald-300 animate-float-slow">
          <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9L10,17Z"/>
          </svg>
        </div>

        {/* Puzzle/Résolution */}
        <div className="absolute bottom-44 right-28 text-orange-300 animate-float-medium">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.5,11H19V7C19,5.89 18.1,5 17,5H13V3.5A2.5,2.5 0 0,0 10.5,1A2.5,2.5 0 0,0 8,3.5V5H4C2.89,5 2,5.89 2,7V10.8H3.5C5,10.8 6.2,12 6.2,13.5C6.2,15 5,16.2 3.5,16.2H2V20C2,21.11 2.89,22 4,22H7.8V20.5C7.8,19 9,17.8 10.5,17.8C12,17.8 13.2,19 13.2,20.5V22H17C18.11,22 19,21.11 19,20V16H20.5A2.5,2.5 0 0,0 23,13.5A2.5,2.5 0 0,0 20.5,11Z"/>
          </svg>
        </div>

        {/* Compass/Direction */}
        <div className="absolute top-92 left-36 text-indigo-400 animate-float-fast">
          <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12M12,11A1,1 0 0,1 13,12A1,1 0 0,1 12,13A1,1 0 0,1 11,12A1,1 0 0,1 12,11M7.07,16.93L16.93,7.07L14.83,14.83L7.07,16.93Z"/>
          </svg>
        </div>

        {/* Settings/Configuration */}
        <div className="absolute bottom-88 left-28 text-gray-400 animate-float-slow">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.22,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.22,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.68 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/>
          </svg>
        </div>

        {/* Presentation/Présentation */}
        <div className="absolute top-48 left-2/3 text-blue-300 animate-float-medium">
          <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21,16V4H3V16H21M21,2A2,2 0 0,1 23,4V16A2,2 0 0,1 21,18H14L16,21V22H8V21L10,18H3C1.89,18 1,17.1 1,16V4C1,2.89 1.89,2 3,2H21M5,6H14V11H5V6M15,6H19V8H15V6M19,9V14H15V9H19M5,12H11V14H5V12Z"/>
          </svg>
        </div>

        {/* Team/Équipe */}
        <div className="absolute bottom-64 left-2/3 text-violet-300 animate-float-fast">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16,4C18.21,4 20,5.79 20,8C20,10.21 18.21,12 16,12C13.79,12 12,10.21 12,8C12,5.79 13.79,4 16,4M16,14C18.67,14 24,15.33 24,18V20H8V18C8,15.33 13.33,14 16,14M8,4C10.21,4 12,5.79 12,8C12,10.21 10.21,12 8,12C5.79,12 4,10.21 4,8C4,5.79 5.79,4 8,4M8,14C10.67,14 16,15.33 16,18V20H0V18C0,15.33 5.33,14 8,14Z"/>
          </svg>
        </div>

        {/* Dollar/Salaire */}
        <div className="absolute top-68 right-12 text-green-400 animate-float-slow">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7,15H9C9,16.08 10.37,17 12,17C13.63,17 15,16.08 15,15C15,13.9 13.96,13.5 11.76,12.97C9.64,12.44 7,11.78 7,9C7,7.21 8.47,5.69 10.5,5.18V3H13.5V5.18C15.53,5.69 17,7.21 17,9H15C15,7.92 13.63,7 12,7C10.37,7 9,7.92 9,9C9,10.1 10.04,10.5 12.24,11.03C14.36,11.56 17,12.22 17,15C17,16.79 15.53,18.31 13.5,18.82V21H10.5V18.82C8.47,18.31 7,16.79 7,15Z"/>
          </svg>
        </div>
      </div>
      
      {/* Contenu principal avec effet de verre */}
      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white/95 backdrop-blur-lg shadow-2xl border border-white/30 p-8">
        {/* Onglets "pill" */}
        <div className="flex border border-gray-300 rounded-full p-1 mb-8 select-none">
          {['signin', 'signup'].map(tab => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => handleTabChange(tab as 'signin' | 'signup')}
                className={`
                  flex-1 text-center py-3 rounded-full font-semibold cursor-pointer
                  transition-all duration-500
                  ${isActive
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-400/50 scale-105'
                    : 'text-purple-700 hover:text-purple-900 hover:bg-purple-100'}
                `}
                type="button"
              >
                {tab === 'signin' ? 'Connexion' : 'Inscription'}
              </button>
            );
          })}
        </div>

        {/* Formulaires (un seul visible avec animation) */}
        <div className="relative min-h-[520px]">
          {/* Connexion */}
          <form
            onSubmit={handleSubmit}
            className={`absolute top-0 left-0 w-full transition-all duration-500 ease-in-out
              ${activeTab === 'signin' ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 -translate-x-10 pointer-events-none z-0'}
            `}
            noValidate
            autoComplete="off"
          >
            <div className="mb-6 text-purple-700 font-bold text-xl tracking-wide drop-shadow-sm">
              Bienvenue !
            </div>

            {successMessage && (
              <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-xl text-sm">
                {successMessage}
              </div>
            )}

            {errors.general && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-xl text-sm">
                {errors.general}
              </div>
            )}

            <label htmlFor="email-login" className="block mb-1 font-medium text-purple-800">
              Email
            </label>
            {errors.email && (
              <div className="text-red-600 text-xs mb-1">{errors.email}</div>
            )}
            <input
              id="email-login"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className={`w-full rounded-xl border px-4 py-2 mb-4 text-purple-900 focus:outline-none focus:ring-4 transition ${
                errors.email 
                  ? 'border-red-500 focus:ring-red-400' 
                  : 'border-purple-300 focus:ring-purple-400'
              }`}
              autoComplete="email"
            />

            <label htmlFor="password-login" className="block mb-1 font-medium text-purple-800">
              Mot de passe
            </label>
            {errors.password && (
              <div className="text-red-600 text-xs mb-1">{errors.password}</div>
            )}
            <div className="relative">
              <input
                id="password-login"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className={`w-full rounded-xl border px-4 py-2 pr-12 mb-6 text-purple-900 focus:outline-none focus:ring-4 transition ${
                  errors.password 
                    ? 'border-red-500 focus:ring-red-400' 
                    : 'border-purple-300 focus:ring-purple-400'
                }`}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2 text-purple-600 hover:text-purple-800 transition-colors"
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-purple-600 py-3 text-white font-semibold hover:scale-105 hover:shadow-lg hover:shadow-purple-500/70 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          {/* Inscription */}
          <form
            onSubmit={handleSubmit}
            className={`absolute top-0 left-0 w-full transition-all duration-500 ease-in-out
              ${activeTab === 'signup' ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-10 pointer-events-none z-0'}
            `}
            noValidate
            autoComplete="off"
          >
            <div className="mb-6 text-purple-700 font-bold text-xl tracking-wide drop-shadow-sm">
              Créez votre compte
            </div>

            {errors.general && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-xl text-sm">
                {errors.general}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="nom-signup" className="block mb-1 font-medium text-purple-800">
                  Nom
                </label>
                {errors.nom && (
                  <div className="text-red-600 text-xs mb-1">{errors.nom}</div>
                )}
                <input
                  id="nom-signup"
                  type="text"
                  value={nom}
                  onChange={e => setNom(e.target.value)}
                  required={activeTab === 'signup'}
                  className={`w-full rounded-xl border px-4 py-2 text-purple-900 focus:outline-none focus:ring-4 transition ${
                    errors.nom 
                      ? 'border-red-500 focus:ring-red-400' 
                      : 'border-purple-300 focus:ring-purple-400'
                  }`}
                  autoComplete="family-name"
                />
              </div>
              <div>
                <label htmlFor="prenom-signup" className="block mb-1 font-medium text-purple-800">
                  Prénom
                </label>
                {errors.prenom && (
                  <div className="text-red-600 text-xs mb-1">{errors.prenom}</div>
                )}
                <input
                  id="prenom-signup"
                  type="text"
                  value={prenom}
                  onChange={e => setPrenom(e.target.value)}
                  required={activeTab === 'signup'}
                  className={`w-full rounded-xl border px-4 py-2 text-purple-900 focus:outline-none focus:ring-4 transition ${
                    errors.prenom 
                      ? 'border-red-500 focus:ring-red-400' 
                      : 'border-purple-300 focus:ring-purple-400'
                  }`}
                  autoComplete="given-name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="telephone-signup" className="block mb-1 font-medium text-purple-800">
                  Téléphone
                </label>
                {errors.telephone && (
                  <div className="text-red-600 text-xs mb-1">{errors.telephone}</div>
                )}
                <input
                  id="telephone-signup"
                  type="tel"
                  value={telephone}
                  onChange={e => setTelephone(e.target.value)}
                  required={activeTab === 'signup'}
                  className={`w-full rounded-xl border px-4 py-2 text-purple-900 focus:outline-none focus:ring-4 transition ${
                    errors.telephone 
                      ? 'border-red-500 focus:ring-red-400' 
                      : 'border-purple-300 focus:ring-purple-400'
                  }`}
                  autoComplete="tel"
                  placeholder="06 12 34 56 78"
                  pattern="[0-9\s\+\-\(\)]+"
                />
              </div>
              <div>
                <label htmlFor="sexe-signup" className="block mb-1 font-medium text-purple-800">
                  Sexe
                </label>
                <select
                  id="sexe-signup"
                  value={sexe}
                  onChange={e => setSexe(e.target.value)}
                  required={activeTab === 'signup'}
                  className="w-full rounded-xl border border-purple-300 px-4 py-2 text-purple-900 focus:outline-none focus:ring-4 focus:ring-purple-400 transition"
                >
                  <option value="homme">Homme</option>
                  <option value="femme">Femme</option>
                </select>
              </div>
            </div>

            <label htmlFor="email-signup" className="block mb-1 font-medium text-purple-800">
              Email
            </label>
            {errors.email && (
              <div className="text-red-600 text-xs mb-1">{errors.email}</div>
            )}
            <input
              id="email-signup"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className={`w-full rounded-xl border px-4 py-2 mb-4 text-purple-900 focus:outline-none focus:ring-4 transition ${
                errors.email 
                  ? 'border-red-500 focus:ring-red-400' 
                  : 'border-purple-300 focus:ring-purple-400'
              }`}
              autoComplete="email"
            />

            <label htmlFor="password-signup" className="block mb-1 font-medium text-purple-800">
              Mot de passe <span className="text-sm text-gray-500">(min. 6 caractères)</span>
            </label>
            {errors.password && (
              <div className="text-red-600 text-xs mb-1">{errors.password}</div>
            )}
            <div className="relative">
              <input
                id="password-signup"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
                className={`w-full rounded-xl border px-4 py-2 pr-12 mb-6 text-purple-900 focus:outline-none focus:ring-4 transition ${
                  errors.password 
                    ? 'border-red-500 focus:ring-red-400' 
                    : 'border-purple-300 focus:ring-purple-400'
                }`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2 text-purple-600 hover:text-purple-800 transition-colors"
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-purple-600 py-3 text-white font-semibold hover:scale-105 hover:shadow-lg hover:shadow-purple-500/70 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Inscription...' : 'S\'inscrire'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
