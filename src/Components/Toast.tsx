import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore } from '@/stores/ui'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

export const ToastProvider: React.FC = () => {
  const { toasts, removeToast } = useUIStore();

  return (
    <div className="fixed bottom-6 right-6 z-[1000] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const borderColors = {
            success: 'border-l-[#4CAF7D] text-[#4CAF7D]',
            error: 'border-l-[#C94040] text-[#FF7A7A]',
            info: 'border-l-[#E8A03A] text-[#E8A03A]',
          };

          const icons = {
            success: <CheckCircle2 className="w-5 h-5 text-[#4CAF7D] shrink-0" />,
            error: <AlertCircle className="w-5 h-5 text-[#C94040] shrink-0" />,
            info: <Info className="w-5 h-5 text-[#E8A03A] shrink-0" />,
          };

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`pointer-events-auto bg-[#16161C] border border-[#2A2A34] border-l-4 rounded-xl p-4 shadow-2xl flex items-start gap-3 backdrop-blur-md ${borderColors[toast.type]}`}
            >
              {icons[toast.type]}
              <div className="flex-1 min-w-0">
                {toast.title && (
                  <h4 className="text-sm font-semibold text-[#F4F2EE] leading-tight mb-0.5">
                    {toast.title}
                  </h4>
                )}
                <p className="text-xs text-[#8A8794] leading-relaxed">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-[#8A8794] hover:text-[#F4F2EE] transition-colors p-1 -mr-1 -mt-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
