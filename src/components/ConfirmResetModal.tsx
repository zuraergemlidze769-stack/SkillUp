import { RotateCcw, X } from 'lucide-react';

interface ConfirmResetModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmResetModal({ open, onCancel, onConfirm }: ConfirmResetModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050814]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="relative w-full max-w-sm rounded-2xl bg-[#121833] border border-[#7C5CFF]/30 shadow-2xl p-6 animate-pop-in">
        <button
          type="button"
          onClick={onCancel}
          aria-label="დახურვა"
          className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-[#A9B2D6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-xl bg-[#3B214A] text-[#F5B841] flex items-center justify-center mb-4">
          <RotateCcw className="w-6 h-6" />
        </div>

        <h2 id="reset-modal-title" className="text-xl font-bold text-[#F4F2FF]">
          თავიდან დავიწყოთ?
        </h2>
        <p className="text-sm text-[#A9B2D6] mt-2 leading-relaxed">
          ყველა მიმდინარე ქულა, ვარსკვლავი და გახსნილი ლეველი წაიშლება და თავგადასავალი 1-ლი ლეველიდან განახლდება.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[44px] rounded-xl bg-[#1A2247] hover:bg-[#242F61] text-[#E5E8FF] text-sm font-semibold transition-colors cursor-pointer"
          >
            გაუქმება
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 min-h-[44px] rounded-xl bg-[#DC4C64] hover:bg-[#E75C73] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            დიახ, თავიდან
          </button>
        </div>
      </div>
    </div>
  );
}
