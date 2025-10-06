import { useState } from 'react';
import { ToastType } from '../components/Toast';

export const useToast = () => {
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
  };
  
  const toastProps = toast ? { ...toast, onClose: () => setToast(null) } : null;

  return { showToast, toastProps };
};
