import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog'
import { CloseIcon } from '@/components/icons'

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-lg',
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={maxWidth}>
        <div className="flex items-center justify-between gap-4 mb-4">
          {title && <DialogTitle>{title}</DialogTitle>}
          <DialogClose asChild>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              title="Close"
              className="w-9 h-9 inline-flex items-center justify-center text-[#A09FA8] hover:text-[#F4F2EE] border border-[#262626] hover:border-[#E8A03A] rounded-[6px] ml-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
            >
              <CloseIcon size={18} />
            </button>
          </DialogClose>
        </div>

        {description && <DialogDescription>{description}</DialogDescription>}

        {children}
      </DialogContent>
    </Dialog>
  );
};
