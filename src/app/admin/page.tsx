'use client';

import { useState, useEffect } from 'react';
import AddUserModal from '../components/AddUserModal';
import EditUserModal from '../components/EditUserModal';
import UserDetailsModal from '../components/UserDetailsModal';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';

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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToView, setUserToView] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Charger les utilisateurs depuis l'API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/users');
      
      if (response.ok) {
        const usersData = await response.json();
        setUsers(usersData);
      } else {
        setError('Erreur lors du chargement des utilisateurs');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  // Charger les utilisateurs au montage du composant
  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (userData: {
    nom: string;
    prenom: string;
    email: string;
    password: string;
    telephone: string;
    sexe: 'homme' | 'femme';
    role: 'admin' | 'user';
  }) => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        await fetchUsers(); // Recharger la liste
        setShowModal(false);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer cet utilisateur ?')) {
      try {
        const response = await fetch(`/api/users/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          await fetchUsers(); // Recharger la liste
        } else {
          setError('Erreur lors de la suppression');
        }
      } catch (error) {
        console.error('Erreur:', error);
        setError('Erreur de connexion');
      }
    }
  };

  const handleEdit = (user: User) => {
    setUserToEdit(user);
    setShowEditModal(true);
  };

  const handleEditUser = async (userData: {
    nom: string;
    prenom: string;
    email: string;
    password?: string;
    telephone: string;
    sexe: 'homme' | 'femme';
    role: 'admin' | 'user';
  }) => {
    if (!userToEdit) return;

    try {
      const response = await fetch(`/api/users/${userToEdit._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        await fetchUsers(); // Recharger la liste
        setShowEditModal(false);
        setUserToEdit(null);
        setError(''); // Effacer les erreurs précédentes
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Erreur lors de la modification');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion');
    }
  };

  const handleDetails = (user: User) => {
    setUserToView(user);
    setShowDetailsModal(true);
  };

  if (loading) {
    return (
      <div className="p-10 bg-gray-50 text-black flex justify-center items-center">
        <div className="text-xl">Chargement des utilisateurs...</div>
      </div>
    );
  }

  return (
    <div className="p-10 bg-gray-50 text-black">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-black">Gestion des utilisateurs</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Ajouter</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <table className="w-full bg-white rounded shadow-md overflow-hidden">
        <thead className="bg-purple-100 text-black">
          <tr>
            <th className="text-left px-6 py-3">Nom</th>
            <th className="text-left px-6 py-3">Prénom</th>
            <th className="text-left px-6 py-3">Email</th>
            <th className="text-left px-6 py-3">Téléphone</th>
            <th className="text-left px-6 py-3">Rôle</th>
            <th className="px-6 py-3 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-8 text-gray-500">
                Aucun utilisateur trouvé
              </td>
            </tr>
          ) : (
            users.map(user => (
              <tr key={user._id} className="border-t hover:bg-purple-50 text-black">
                <td className="px-6 py-3">{user.nom}</td>
                <td className="px-6 py-3">{user.prenom}</td>
                <td className="px-6 py-3">{user.email}</td>
                <td className="px-6 py-3">{user.telephone}</td>
                <td className="px-6 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    user.role === 'admin' 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-3 text-center space-x-2">
                  <button
                    onClick={() => handleDetails(user)}
                    className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                    title="Voir les détails"
                  >
                    <Eye size={18} />
                  </button>
                  <button
                    onClick={() => handleEdit(user)}
                    className="text-yellow-600 hover:text-yellow-800 p-1 rounded hover:bg-yellow-50"
                    title="Modifier"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(user._id)}
                    className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50"
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {showModal && (
        <AddUserModal
          onAdd={handleAddUser}
          onClose={() => setShowModal(false)}
        />
      )}

      {showEditModal && userToEdit && (
        <EditUserModal
          user={userToEdit}
          onEdit={handleEditUser}
          onClose={() => {
            setShowEditModal(false);
            setUserToEdit(null);
          }}
        />
      )}

      {showDetailsModal && userToView && (
        <UserDetailsModal
          user={userToView}
          onClose={() => {
            setShowDetailsModal(false);
            setUserToView(null);
          }}
        />
      )}
    </div>
  );
}
