'use client';

import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, X, AlertCircle } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  duration?: number;
  onClose: () => void;
}

export default function Toast({ message, type, duration = 5000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleClose = useCallback(() => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose();
    }, 300);
  }, [onClose]);

  useEffect(() => {
    // Animation d'entrée
    const timer = setTimeout(() => setIsVisible(true), 100);
    
    // Auto fermeture
    const closeTimer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => {
      clearTimeout(timer);
      clearTimeout(closeTimer);
    };
  }, [duration, handleClose]);

  const bgColor = type === 'success' 
    ? 'bg-gradient-to-r from-emerald-50 to-green-50 border-green-200' 
    : 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200';
  
  const textColor = type === 'success' ? 'text-green-800' : 'text-red-800';
  const iconColor = type === 'success' ? 'text-green-600' : 'text-red-600';

  return (
    <div className={`
      fixed top-4 right-4 z-50 max-w-sm w-full transform transition-all duration-300 ease-out
      ${isVisible && !isLeaving 
        ? 'translate-x-0 opacity-100 scale-100' 
        : 'translate-x-full opacity-0 scale-95'
      }
    `}>
      <div className={`
        ${bgColor} border rounded-xl shadow-lg p-4 backdrop-blur-lg
        flex items-start gap-3 relative overflow-hidden
      `}>
        {/* Barre de progression */}
        <div 
          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-purple-400 to-blue-500 animate-toast-progress"
          style={{ 
            animationDuration: `${duration}ms` 
          }}
        ></div>
        
        {/* Icône */}
        <div className={`${iconColor} flex-shrink-0 mt-0.5`}>
          {type === 'success' ? (
            <CheckCircle2 size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
        </div>
        
        {/* Message */}
        <div className={`${textColor} text-sm font-medium flex-1 leading-relaxed`}>
          {message}
        </div>
        
        {/* Bouton fermer */}
        <button
          onClick={handleClose}
          className={`${iconColor} hover:bg-white/50 rounded-lg p-1 transition-colors flex-shrink-0`}
          aria-label="Fermer"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}