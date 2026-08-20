import React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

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
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-[#0E0E12]/80 backdrop-blur-md"
              />
            </Dialog.Overlay>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full ${maxWidth} bg-[#1E1E28] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 shadow-2xl relative my-8 focus:outline-none`}
                >
                  <div className="flex items-center justify-between mb-4">
                    {title && (
                      <Dialog.Title className="text-xl font-display text-[#F4F2EE] tracking-wider uppercase">
                        {title}
                      </Dialog.Title>
                    )}
                    <Dialog.Close asChild>
                      <button
                        onClick={onClose}
                        className="text-[#8A8794] hover:text-[#F4F2EE] p-1.5 rounded-lg hover:bg-[#2A2A34]/50 transition-colors ml-auto cursor-pointer"
                        aria-label="Close"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </Dialog.Close>
                  </div>

                  {description && (
                    <Dialog.Description className="text-sm text-[#8A8794] mb-6">
                      {description}
                    </Dialog.Description>
                  )}

                  {children}
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};
