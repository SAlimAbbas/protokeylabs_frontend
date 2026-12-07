import React from "react";
import { useUIStore } from "@/stores/ui";
import { CloseIcon } from "./icons";

export const ToastProvider: React.FC = () => {
  const { toasts, removeToast } = useUIStore();

  return (
    <div className="fixed bottom-6 right-6 z-[1000] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const borderColors = {
          success: "border-l-[#4CAF7D]",
          error: "border-l-[#E5605A]",
          info: "border-l-[#E8A03A]",
        };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-[#121212] border border-[#262626] border-l-4 rounded-[10px] p-4 flex items-start justify-between gap-3 ${borderColors[toast.type]}`}
          >
            <div className="flex-1 min-w-0">
              {toast.title && (
                <h4 className="text-sm font-semibold text-[#F4F2EE] leading-tight mb-0.5">
                  {toast.title}
                </h4>
              )}
              <p className="text-sm text-[#A09FA8] leading-snug">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-xs text-[#A09FA8] hover:text-[#F4F2EE] rounded-[6px] px-2 py-0.5 cursor-pointer shrink-0"
            >
              <CloseIcon size={24} className="text-[#E5605A]" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
