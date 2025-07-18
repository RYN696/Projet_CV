'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface CVData {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  originalName: string;
  uploadDate: string;
  score: number;
  status: string;
  fileSize: number;
  analyzedSections: any;
  adminNote?: string;
}

interface CVStats {
  averageScore: number;
  totalCVs: number;
  highScoreCVs: number;
  mediumScoreCVs: number;
  lowScoreCVs: number;
}

export default function AdminCVPage() {
  const { data: session } = useSession();
  const [cvs, setCvs] = useState<CVData[]>([]);
  const [stats, setStats] = useState<CVStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCV, setSelectedCV] = useState<CVData | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const fetchCVs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/cv');
      const data = await response.json();

      if (response.ok) {
        setCvs(data.cvs);
        setStats(data.stats);
      } else {
        setError(data.error || 'Erreur lors du chargement');
      }
    } catch (error) {
      setError('Erreur lors du chargement des CVs');
    } finally {
      setLoading(false);
    }
  };

  const deleteCV = async (cvId: string, userName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le CV de ${userName} ? Cette action est irréversible.`)) {
      return;
    }

    try {
      setIsDeleting(cvId);
      const response = await fetch(`/api/cv?id=${cvId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        // Recharger la liste des CVs
        fetchCVs();
        alert('CV supprimé avec succès');
      } else {
        alert(data.error || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression du CV');
    } finally {
      setIsDeleting(null);
    }
  };

  useEffect(() => {
    if (session) {
      fetchCVs();
    }
  }, [session]);

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600 bg-green-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'analyzed': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFileSize = (bytes: number) => {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Accès non autorisé
          </h1>
          <p className="text-gray-600">Vous devez être connecté comme admin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* En-tête */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Gestion des CVs
          </h1>
          
          {/* Statistiques */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-blue-600">Total CVs</h3>
                <p className="text-2xl font-bold text-blue-900">{stats.totalCVs}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-green-600">Score élevé (≥70)</h3>
                <p className="text-2xl font-bold text-green-900">{stats.highScoreCVs}</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-yellow-600">Score moyen (40-69)</h3>
                <p className="text-2xl font-bold text-yellow-900">{stats.mediumScoreCVs}</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-red-600">Score faible (&lt;40)</h3>
                <p className="text-2xl font-bold text-red-900">{stats.lowScoreCVs}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-purple-600">Score moyen</h3>
                <p className="text-2xl font-bold text-purple-900">
                  {stats.averageScore ? stats.averageScore.toFixed(1) : '0'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Tableau des CVs */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Chargement...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-600">
              {error}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Utilisateur
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fichier
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Score
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {cvs.map((cv) => (
                      <tr key={cv._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {cv.userId.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {cv.userId.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm text-gray-900">
                              {cv.originalName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatFileSize(cv.fileSize)}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getScoreColor(cv.score)}`}>
                            {cv.score}/100
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(cv.status)}`}>
                            {cv.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(cv.uploadDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => {
                              setSelectedCV(cv);
                              setShowDetails(true);
                            }}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            Détails
                          </button>
                          <button
                            onClick={() => deleteCV(cv._id, cv.userId.name)}
                            disabled={isDeleting === cv._id}
                            className="text-red-600 hover:text-red-900"
                          >
                            {isDeleting === cv._id ? 'Suppression...' : 'Supprimer'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </>
          )}
        </div>

        {/* Modal de détails */}
        {showDetails && selectedCV && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">
                    Détails du CV - {selectedCV.userId.name}
                  </h2>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-medium text-gray-900">Informations générales</h3>
                      <div className="mt-2 text-sm text-gray-600">
                        <p><strong>Email:</strong> {selectedCV.userId.email}</p>
                        <p><strong>Fichier:</strong> {selectedCV.originalName}</p>
                        <p><strong>Taille:</strong> {formatFileSize(selectedCV.fileSize)}</p>
                        <p><strong>Date d'upload:</strong> {formatDate(selectedCV.uploadDate)}</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Score d'analyse</h3>
                      <div className="mt-2">
                        <div className={`inline-flex px-3 py-1 text-lg font-bold rounded-full ${getScoreColor(selectedCV.score)}`}>
                          {selectedCV.score}/100
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Sections analysées</h3>
                    <div className="grid gap-4">
                      {Object.entries(selectedCV.analyzedSections).map(([section, items]) => (
                        <div key={section} className="bg-gray-50 rounded-lg p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">{section}</h4>
                          <ul className="space-y-1">
                            {(items as string[]).map((item, index) => (
                              <li key={index} className="text-sm text-gray-700 flex items-start">
                                <span className="text-blue-600 mr-2">•</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
