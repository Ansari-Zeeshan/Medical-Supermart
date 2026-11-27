import React from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { Modal } from './Modal.js';
import { ButtonVariant } from './Button.js';

export type DialogType = 'danger' | 'warning' | 'info' | 'success';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: DialogType;
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm Action',
  cancelText = 'Cancel',
  type = 'danger',
  loading = false
}) => {
  const typeConfig: Record<DialogType, { icon: React.ReactNode; variant: ButtonVariant; iconBg: string }> = {
    danger: {
      icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
      variant: 'destructive',
      iconBg: 'bg-red-500/10 border-red-500/20'
    },
    warning: {
      icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
      variant: 'accent',
      iconBg: 'bg-amber-500/10 border-amber-500/20'
    },
    info: {
      icon: <Info className="w-5 h-5 text-[#F4C24A]" />,
      variant: 'brand',
      iconBg: 'bg-[#F4C24A]/15 border-[#F4C24A]/30'
    },
    success: {
      icon: <CheckCircle className="w-5 h-5 text-[#10B981]" />,
      variant: 'brand',
      iconBg: 'bg-[#10B981]/10 border-[#10B981]/20'
    }
  };

  const currentConfig = typeConfig[type];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="md"
      onConfirm={onConfirm}
      confirmText={confirmText}
      confirmVariant={currentConfig.variant}
      cancelText={cancelText}
      loading={loading}
    >
      <div className="flex items-start gap-4 py-2">
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${currentConfig.iconBg}`}>
          {currentConfig.icon}
        </div>
        <div className="space-y-1">
          <p className="text-sm text-[var(--ink)] leading-relaxed font-medium">
            {message}
          </p>
          <p className="text-xs text-[var(--muted)]">
            This action will be permanently recorded in the security audit trail.
          </p>
        </div>
      </div>
    </Modal>
  );
};
