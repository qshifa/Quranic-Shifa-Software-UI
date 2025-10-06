import React, { useState, useEffect } from 'react';
import { IconAlertTriangle } from './Icons';
import { useAppContext } from '../context/AppContext';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string | React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
}) => {
  const [isRendered, setIsRendered] = useState(isOpen);
  const { t } = useAppContext();

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
    } else {
      // When isOpen becomes false, start the closing animation.
      // The component will unmount after the animation completes.
      const timer = setTimeout(() => {
        setIsRendered(false);
      }, 300); // Must match animation duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isRendered) {
    return null;
  }

  const iconColor = variant === 'danger' ? 'text-[--color-danger-strong]' : 'text-[--color-warning-strong]';
  const iconBgColor = variant === 'danger' ? 'bg-[--color-danger-soft]' : 'bg-[--color-warning-soft]';
  const confirmButtonColor = variant === 'danger' 
    ? 'bg-[--color-danger-strong] hover:opacity-90 focus:ring-[--color-danger-strong]' 
    : 'bg-[--color-warning-strong] hover:opacity-90 focus:ring-[--color-warning-strong]';

  const animationClass = isOpen ? 'animate-fade-in-up' : 'animate-fade-out-down';

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
      onClick={onClose}
      aria-modal="true" 
      role="dialog"
    >
      <div 
        className={`bg-[--bg-card] rounded-lg shadow-xl p-6 w-full max-w-md mx-4 transform ${animationClass}`}
        onClick={(e) => e.stopPropagation()} // Prevent modal closing when clicking inside it
      >
        <div className="flex items-start">
          <div className={`flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${iconBgColor} sm:mx-0 sm:h-10 sm:w-10`}>
            <IconAlertTriangle className={`h-6 w-6 ${iconColor}`} />
          </div>
          <div className="ml-4 text-left">
            <h3 className="text-lg font-bold text-[--text-heading]" id="modal-title">
              {title}
            </h3>
            <div className="mt-2">
              <div className="text-sm text-[--text-default]">
                {message}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 sm:mt-8 sm:flex sm:flex-row-reverse gap-3">
          <button
            type="button"
            className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white ${confirmButtonColor} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[--bg-card] sm:w-auto sm:text-sm`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-[--border-default] shadow-sm px-4 py-2 bg-[--bg-card] text-base font-medium text-[--text-heading] hover:bg-[--bg-soft] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[--bg-card] focus:ring-[--color-primary] sm:mt-0 sm:w-auto sm:text-sm"
            onClick={onClose}
          >
            {t.cancel}
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fade-out-down {
          from { opacity: 1; transform: translateY(0) scale(1); }
          to { opacity: 0; transform: translateY(20px) scale(0.95); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
        .animate-fade-out-down {
          animation: fade-out-down 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ConfirmationModal;