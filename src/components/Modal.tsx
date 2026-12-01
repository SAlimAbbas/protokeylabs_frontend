import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog'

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
              className="text-sm text-[#A09FA8] hover:text-[#F4F2EE] border border-[#262626] rounded-[6px] px-2.5 py-1 ml-auto cursor-pointer"
            >
              Close
            </button>
          </DialogClose>
        </div>

        {description && <DialogDescription>{description}</DialogDescription>}

        {children}
      </DialogContent>
    </Dialog>
  );
};
