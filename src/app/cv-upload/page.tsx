'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';

interface CVData {
  _id: string;
  originalName: string;
  score: number;
  status: string;
  uploadDate: string;
}

export default function CVUploadPage() {
  const { data: session } = useSession();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [userCV, setUserCV] = useState<CVData | null>(null);
  const [isLoadingCV, setIsLoadingCV] = useState(true);

  useEffect(() => {
    loadUserCV();
  }, []);

  const loadUserCV = async () => {
    try {
      const response = await fetch('/api/cv');
      if (response.ok) {
        const data = await response.json();
        setUserCV(data.cv);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du CV:', error);
    } finally {
      setIsLoadingCV(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setMessage('Veuillez sélectionner un fichier PDF');
        setUploadStatus('error');
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setMessage('Le fichier est trop volumineux (max 10MB)');
        setUploadStatus('error');
        return;
      }
      setFile(selectedFile);
      setUploadStatus('idle');
      setMessage('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Veuillez sélectionner un fichier');
      setUploadStatus('error');
      return;
    }

    setIsUploading(true);
    setUploadStatus('idle');
    setMessage('Analyse du CV en cours...');

    try {
      const formData = new FormData();
      formData.append('cv', file);

      const response = await fetch('/api/cv', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setUploadStatus('success');
        setMessage('CV analysé avec succès !');
        setScore(data.score);
        setFile(null);
        // Recharger le CV
        loadUserCV();
        // Réinitialiser l'input file
        const fileInput = document.getElementById('cv-file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setUploadStatus('error');
        setMessage(data.error || 'Erreur lors de l\'upload');
      }
    } catch (error) {
      setUploadStatus('error');
      setMessage('Erreur de connexion');
      console.error('Erreur upload:', error);
    } finally {
      setIsUploading(false);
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

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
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
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Uploader votre CV
          </h1>

          {/* Zone d'upload */}
          <div className="mb-8">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="space-y-4">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div>
                  <label
                    htmlFor="cv-file"
                    className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Choisir un fichier PDF
                  </label>
                  <input
                    id="cv-file"
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                <p className="text-sm text-gray-500">
                  ou glissez-déposez votre CV ici (PDF uniquement, max 10MB)
                </p>
              </div>
            </div>

            {file && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-blue-900">{file.name}</p>
                    <p className="text-sm text-blue-600">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Status Messages */}
            {message && (
              <div className={`mt-4 p-4 rounded-lg flex items-center space-x-2 ${
                uploadStatus === 'success' 
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : uploadStatus === 'error'
                  ? 'bg-red-100 text-red-700 border border-red-300'
                  : 'bg-blue-100 text-blue-700 border border-blue-300'
              }`}>
                {uploadStatus === 'success' && <CheckCircle size={20} />}
                {uploadStatus === 'error' && <AlertCircle size={20} />}
                <span>{message}</span>
              </div>
            )}

            {file && (
              <div className="mt-6">
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Analyse en cours...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={20} />
                      <span>Analyser le CV</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Score Display */}
            {score !== null && uploadStatus === 'success' && (
              <div className="mt-6 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Score obtenu</h3>
                <div className={`inline-flex items-center px-4 py-2 rounded-full font-bold text-lg ${getScoreColor(score)}`}>
                  {score}/100
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Ce score reflète la qualité et la complétude de votre CV selon nos critères d'évaluation.
                </p>
              </div>
            )}
          </div>

          {/* Mon CV - État actuel */}
          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold text-purple-700 mb-4 flex items-center">
              <FileText className="mr-2" size={24} />
              Mon CV
            </h2>

            {isLoadingCV ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : !userCV ? (
              <div className="text-center py-8 text-gray-500">
                <FileText size={48} className="mx-auto mb-4 opacity-50" />
                <p>Aucun CV uploadé pour le moment</p>
                <p className="text-sm">Uploadez votre CV pour commencer</p>
              </div>
            ) : (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 border border-purple-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText size={24} className="text-purple-600" />
                    <div>
                      <h3 className="font-semibold text-gray-800">{userCV.originalName}</h3>
                      <p className="text-sm text-gray-600">
                        Uploadé le {formatDate(userCV.uploadDate)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    {/* Score */}
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">Score</p>
                      <span className={`px-4 py-2 rounded-full font-bold text-lg ${getScoreColor(userCV.score)}`}>
                        {userCV.score}/100
                      </span>
                    </div>
                    
                    {/* Statut */}
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">Statut</p>
                      <span className={`px-3 py-1 rounded-full font-medium text-sm ${
                        userCV.status === 'analyzed' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {userCV.status === 'analyzed' ? 'Analysé' : 'En attente'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-purple-200">
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>Note:</strong> Vous pouvez uploader un nouveau CV. L'ancien sera automatiquement remplacé.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Ancienne section résultats supprimée car nous n'affichons plus que le score */}
        </div>
      </div>
    </div>
  );
}
