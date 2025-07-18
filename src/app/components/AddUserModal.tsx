'use client';

import { useState } from 'react';
import { UserPlus, X } from 'lucide-react';

type AddUserModalProps = {
  onAdd: (user: {
    nom: string;
    prenom: string;
    email: string;
    password: string;
    telephone: string;
    sexe: 'homme' | 'femme';
    role: 'admin' | 'user';
  }) => void;
  onClose: () => void;
};

export default function AddUserModal({ onAdd, onClose }: AddUserModalProps) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telephone, setTelephone] = useState('');
  const [sexe, setSexe] = useState<'homme' | 'femme'>('homme');
  const [role, setRole] = useState<'admin' | 'user'>('user');

  const handleSubmit = () => {
    if (!nom.trim() || !prenom.trim() || !email.trim() || !password.trim() || !telephone.trim()) {
      alert('Veuillez remplir tous les champs.');
      return;
    }
    
    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Veuillez saisir un email valide.');
      return;
    }
    
    // Simple validation téléphone
    const phoneRegex = /^[+]?[0-9\s-]{8,15}$/;
    if (!phoneRegex.test(telephone)) {
      alert('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    
    if (password.length < 6) {
      alert('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    onAdd({
      nom,
      prenom,
      email,
      password,
      telephone,
      sexe,
      role,
    });
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-white p-8 rounded-xl shadow-xl w-full max-w-lg text-gray-800 max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-purple-700 flex items-center space-x-2">
            <UserPlus size={24} />
            <span>Ajouter un utilisateur</span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Nom"
            value={nom}
            onChange={e => setNom(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <input
            type="text"
            placeholder="Prénom"
            value={prenom}
            onChange={e => setPrenom(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <input
            type="tel"
            placeholder="Téléphone"
            value={telephone}
            onChange={e => setTelephone(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <div>
            <label className="block mb-1 font-semibold">Sexe :</label>
            <div className="flex space-x-4">
              {['homme', 'femme'].map(option => (
                <label key={option} className="inline-flex items-center space-x-2">
                  <input
                    type="radio"
                    name="sexe"
                    value={option}
                    checked={sexe === option}
                    onChange={() => setSexe(option as 'homme' | 'femme')}
                    className="form-radio text-purple-600"
                  />
                  <span className="capitalize">{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block mb-1 font-semibold">Rôle :</label>
            <select
              value={role}
              onChange={e => setRole(e.target.value as 'admin' | 'user')}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition flex items-center space-x-2"
          >
            <UserPlus size={16} />
            <span>Ajouter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
