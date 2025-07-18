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

export default function UserPage() {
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-purple-100">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
              Analyseur de CV Intelligent
            </h1>
            <p className="text-gray-600 text-lg">
              Uploadez votre CV et obtenez une analyse détaillée avec score de performance
            </p>
          </div>

          {/* Zone d'upload améliorée */}
          <div className="mb-10">
            <div className="relative border-2 border-dashed border-purple-300 rounded-2xl p-12 text-center bg-gradient-to-br from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100 transition-all duration-300 group">
              <div className="space-y-6">
                {/* Icône animée */}
                <div className="mx-auto w-20 h-20 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg
                    className="w-10 h-10 text-white"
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
                </div>
                
                <div>
                  <label
                    htmlFor="cv-file"
                    className="cursor-pointer inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Choisir mon CV
                  </label>
                  <input
                    id="cv-file"
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                
                <div className="space-y-2">
                  <p className="text-lg font-medium text-purple-700">
                    ou glissez-déposez votre CV ici
                  </p>
                  <p className="text-sm text-gray-500">
                    Format PDF uniquement • Taille max: 10MB
                  </p>
                </div>
              </div>
            </div>

            {file && (
              <div className="mt-6 p-6 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-xl border border-purple-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-semibold text-purple-900">{file.name}</p>
                      <p className="text-sm text-purple-600">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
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

            {/* Messages de statut améliorés */}
            {message && (
              <div className={`mt-6 p-6 rounded-xl flex items-center space-x-4 ${
                uploadStatus === 'success' 
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-800 border border-green-200'
                  : uploadStatus === 'error'
                  ? 'bg-gradient-to-r from-red-50 to-rose-50 text-red-800 border border-red-200'
                  : 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 border border-blue-200'
              }`}>
                <div className={`p-2 rounded-full ${
                  uploadStatus === 'success' 
                    ? 'bg-green-100'
                    : uploadStatus === 'error'
                    ? 'bg-red-100'
                    : 'bg-blue-100'
                }`}>
                  {uploadStatus === 'success' && <CheckCircle size={24} className="text-green-600" />}
                  {uploadStatus === 'error' && <AlertCircle size={24} className="text-red-600" />}
                  {uploadStatus === 'idle' && (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  )}
                </div>
                <span className="font-medium text-lg">{message}</span>
              </div>
            )}

            {file && (
              <div className="mt-8">
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 px-8 rounded-xl hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center space-x-3 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      <span>Analyse en cours...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span>Analyser mon CV</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Affichage du score amélioré */}
            {score !== null && uploadStatus === 'success' && (
              <div className="mt-8 p-8 bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 rounded-2xl border-2 border-purple-200 shadow-lg">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-purple-800 mb-4">🎯 Score d'analyse</h3>
                  <div className="relative inline-block">
                    <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full font-bold text-3xl border-4 ${getScoreColor(score)} shadow-lg`}>
                      <span className="drop-shadow-sm">{score}/100</span>
                    </div>
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full opacity-75 blur animate-pulse"></div>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <div className="text-2xl font-bold text-purple-600">
                        {score >= 80 ? '🏆' : score >= 60 ? '⭐' : '💪'}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {score >= 80 ? 'Excellent' : score >= 60 ? 'Bien' : 'À améliorer'}
                      </div>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <div className="text-2xl font-bold text-indigo-600">📊</div>
                      <div className="text-sm text-gray-600 mt-1">Analyse IA</div>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <div className="text-2xl font-bold text-purple-600">✨</div>
                      <div className="text-sm text-gray-600 mt-1">Qualifié</div>
                    </div>
                  </div>
                  <p className="text-purple-700 mt-6 font-medium">
                    Ce score reflète la qualité et la complétude de votre CV selon nos critères d'évaluation avancés.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Mon CV - État actuel amélioré */}
          <div className="border-t-2 border-purple-100 pt-8 mt-10">
            <h2 className="text-2xl font-bold text-purple-800 mb-6 flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                <FileText className="text-white" size={24} />
              </div>
              Mon CV Actuel
            </h2>

            {isLoadingCV ? (
              <div className="flex justify-center py-12">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                  <span className="text-purple-600 font-medium">Chargement...</span>
                </div>
              </div>
            ) : !userCV ? (
              <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-purple-50 rounded-2xl border-2 border-dashed border-purple-200">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText size={32} className="text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun CV uploadé</h3>
                <p className="text-gray-500">Uploadez votre premier CV pour commencer l'analyse</p>
              </div>
            ) : (
              <div className="bg-gradient-to-r from-purple-50 via-white to-indigo-50 rounded-2xl p-8 border-2 border-purple-100 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
                      <FileText size={28} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{userCV.originalName}</h3>
                      <p className="text-sm text-purple-600 font-medium">
                        📅 Uploadé le {formatDate(userCV.uploadDate)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Score */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-2 font-medium">Score d'analyse</p>
                      <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full font-bold text-xl border-3 ${getScoreColor(userCV.score)}`}>
                        {userCV.score}
                      </div>
                    </div>
                  </div>
                  
                  {/* Statut */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-2 font-medium">Statut</p>
                      <div className="flex items-center justify-center">
                        <span className={`px-4 py-2 rounded-full font-semibold text-sm flex items-center space-x-2 ${
                          userCV.status === 'analyzed' 
                            ? 'bg-green-100 text-green-800 border border-green-200'
                            : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                        }`}>
                          <span>{userCV.status === 'analyzed' ? '✅' : '⏳'}</span>
                          <span>{userCV.status === 'analyzed' ? 'Analysé' : 'En attente'}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
