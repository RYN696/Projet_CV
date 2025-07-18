'use client';

import { User, X, Mail, Phone, Calendar, Shield } from 'lucide-react';

type User = {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  sexe: 'homme' | 'femme';
  role: 'admin' | 'user';
  createdAt: string;
};

type UserDetailsModalProps = {
  user: User;
  onClose: () => void;
};

export default function UserDetailsModal({ user, onClose }: UserDetailsModalProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-xl w-full max-w-md text-gray-800 max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-blue-600 p-6 rounded-t-xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3 text-white">
              <User size={24} />
              <h2 className="text-xl font-bold">Détails de l'utilisateur</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-1 hover:bg-white/20 rounded-lg transition-all"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Photo de profil et nom */}
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <User size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">
              {user.prenom} {user.nom}
            </h3>
            <div className="mt-2">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                user.role === 'admin' 
                  ? 'bg-red-100 text-red-800 border border-red-200' 
                  : 'bg-blue-100 text-blue-800 border border-blue-200'
              }`}>
                <Shield size={14} className="mr-1" />
                {user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
              </span>
            </div>
          </div>

          {/* Informations personnelles */}
          <div className="space-y-4">
            <div className="border-l-4 border-purple-500 pl-4">
              <h4 className="text-lg font-semibold text-gray-700 mb-3">Informations personnelles</h4>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail size={18} className="text-purple-500" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Phone size={18} className="text-purple-500" />
                  <div>
                    <p className="text-sm text-gray-500">Téléphone</p>
                    <p className="font-medium">{user.telephone}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <User size={18} className="text-purple-500" />
                  <div>
                    <p className="text-sm text-gray-500">Sexe</p>
                    <p className="font-medium capitalize">{user.sexe}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Calendar size={18} className="text-purple-500" />
                  <div>
                    <p className="text-sm text-gray-500">Date de création</p>
                    <p className="font-medium">{formatDate(user.createdAt)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Supprimé */}
      </div>
    </div>
  );
}
