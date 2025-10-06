import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export const useConfirmationModal = () => {
  const { t } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState<{
      title: string;
      message: React.ReactNode;
      onConfirm: () => void;
      confirmText: string;
      variant?: 'danger' | 'warning';
  } | null>(null);

  const openConfirmationModal = (
      title: string, 
      message: React.ReactNode, 
      onConfirm: () => void, 
      confirmText: string, 
      variant: 'danger' | 'warning' = 'danger'
  ) => {
    setContent({ title, message, onConfirm, confirmText, variant });
    setIsOpen(true);
  };
  
  const closeModal = () => setIsOpen(false);

  const onConfirmWrapper = () => {
    if (content?.onConfirm) {
      content.onConfirm();
      // The passed onConfirm function is responsible for closing the modal
      // by calling `closeConfirmationModal` which is now returned by the hook.
      // This allows for conditional closing (e.g. form validation).
    }
  };

  const modalProps = {
    isOpen,
    onClose: closeModal,
    onConfirm: onConfirmWrapper,
    title: content?.title || '',
    message: content?.message || '',
    confirmText: content?.confirmText || 'Confirm',
    cancelText: t.goBack,
    variant: content?.variant,
  };

  return { openConfirmationModal, closeConfirmationModal: closeModal, modalProps };
};
