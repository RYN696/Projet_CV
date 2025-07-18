'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { FileText, AlertCircle, Clock, CheckCircle } from 'lucide-react';

interface CVData {
  _id: string;
  originalName: string;
  uploadDate: string;
  score: number;
  status: string;
  fileSize: number;
  analyzedSections: any;
}

export default function UserCVStatusPage() {
  const { data: session } = useSession();
  const [cvs, setCvs] = useState<CVData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCV, setSelectedCV] = useState<CVData | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const fetchCVs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/cv');
      const data = await response.json();

      if (response.ok) {
        setCvs(data.cvs);
      } else {
        setError(data.error || 'Erreur lors du chargement');
      }
    } catch (error) {
      setError('Erreur lors du chargement des CVs');
    } finally {
      setLoading(false);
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

  const getStatusText = (status: string) => {
    switch (status) {
      case 'analyzed': return 'Analysé';
      case 'pending': return 'En attente';
      case 'error': return 'Erreur';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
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
          <p className="text-gray-600">Vous devez être connecté pour accéder à cette page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Mes CVs
          </h1>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Chargement...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          ) : cvs.length === 0 ? (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun CV</h3>
              <p className="mt-1 text-sm text-gray-500">
                Vous n'avez pas encore uploadé de CV.
              </p>
              <div className="mt-6">
                <a
                  href="/cv-upload"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <svg className="-ml-1 mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  Uploader un CV
                </a>
              </div>
            </div>
          ) : (
            <div className="grid gap-6">
              {cvs.map((cv) => (
                <div key={cv._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <svg className="h-8 w-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-medium text-gray-900 truncate">
                            {cv.originalName}
                          </h3>
                          <div className="flex items-center space-x-4 mt-1">
                            <p className="text-sm text-gray-500">
                              Uploadé le {formatDate(cv.uploadDate)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatFileSize(cv.fileSize)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(cv.status)}`}>
                        {getStatusText(cv.status)}
                      </span>
                      
                      {cv.status === 'analyzed' && (
                        <span className={`inline-flex px-3 py-1 text-sm font-bold rounded-full ${getScoreColor(cv.score)}`}>
                          Score: {cv.score}/100
                        </span>
                      )}
                      
                      {cv.status === 'analyzed' && (
                        <button
                          onClick={() => {
                            setSelectedCV(cv);
                            setShowDetails(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 font-medium text-sm"
                        >
                          Voir détails
                        </button>
                      )}
                    </div>
                  </div>

                  {cv.status === 'analyzed' && (
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(cv.analyzedSections).slice(0, 4).map(([section, items]) => (
                        <div key={section} className="bg-gray-50 rounded p-3">
                          <h4 className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                            {section}
                          </h4>
                          <p className="text-sm text-gray-900 mt-1">
                            {(items as string[]).length} élément{(items as string[]).length > 1 ? 's' : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Modal de détails */}
          {showDetails && selectedCV && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-900">
                      Analyse détaillée - {selectedCV.originalName}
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

                  <div className="mb-6">
                    <div className="flex items-center space-x-4">
                      <div className={`inline-flex px-4 py-2 text-lg font-bold rounded-full ${getScoreColor(selectedCV.score)}`}>
                        Score: {selectedCV.score}/100
                      </div>
                      <div className="text-sm text-gray-600">
                        Analysé le {formatDate(selectedCV.uploadDate)}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Sections détectées</h3>
                    <div className="grid gap-4">
                      {Object.entries(selectedCV.analyzedSections).map(([section, items]) => (
                        <div key={section} className="bg-gray-50 rounded-lg p-4">
                          <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                            {section}
                            <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {(items as string[]).length} élément{(items as string[]).length > 1 ? 's' : ''}
                            </span>
                          </h4>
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
          )}
        </div>
      </div>
    </div>
  );
}
