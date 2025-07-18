'use client';

import { useState, useEffect } from 'react';
import { Edit, X, Save, Eye, EyeOff } from 'lucide-react';

type User = {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  sexe: 'homme' | 'femme';
  role: 'admin' | 'user';
};

type EditUserModalProps = {
  user: User;
  onEdit: (userData: {
    nom: string;
    prenom: string;
    email: string;
    password?: string;
    telephone: string;
    sexe: 'homme' | 'femme';
    role: 'admin' | 'user';
  }) => void;
  onClose: () => void;
};

export default function EditUserModal({ user, onEdit, onClose }: EditUserModalProps) {
  const [formData, setFormData] = useState({
    nom: user.nom,
    prenom: user.prenom,
    email: user.email,
    password: '',
    telephone: user.telephone,
    sexe: user.sexe,
    role: user.role,
  });
  const [changePassword, setChangePassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Préparer les données à envoyer
    const updateData = {
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      telephone: formData.telephone,
      sexe: formData.sexe,
      role: formData.role,
      ...(changePassword && formData.password ? { password: formData.password } : {})
    };
    
    onEdit(updateData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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
            <Edit size={24} />
            <span>Modifier l'utilisateur</span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="nom"
            placeholder="Nom"
            value={formData.nom}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <input
            type="text"
            name="prenom"
            placeholder="Prénom"
            value={formData.prenom}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <input
            type="tel"
            name="telephone"
            placeholder="Téléphone"
            value={formData.telephone}
            onChange={handleChange}
            required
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
                    checked={formData.sexe === option}
                    onChange={handleChange}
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
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>

          <div>
            <label className="inline-flex items-center space-x-2 font-semibold">
              <input
                type="checkbox"
                checked={changePassword}
                onChange={(e) => setChangePassword(e.target.checked)}
                className="form-checkbox text-purple-600 rounded"
              />
              <span>Changer le mot de passe</span>
            </label>
          </div>

          {changePassword && (
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Nouveau mot de passe"
                value={formData.password}
                onChange={handleChange}
                required={changePassword}
                className="w-full px-4 py-2 pr-12 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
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
          )}

          <div className="flex justify-end mt-6">
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition flex items-center space-x-2"
            >
              <Save size={16} />
              <span>Modifier</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
