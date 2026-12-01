import { AnimatePresence, motion } from 'framer-motion';
import { Check, AlertCircle, Info, X } from 'lucide-react';

const ICONS = {
  success: Check,
  error: AlertCircle,
  info: Info,
};

export default function Toast({ toast, onDismiss }) {
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex items-center gap-3 border border-[#DCD8D0] bg-[#191919] px-4 py-3 text-sm text-[#F5F3EE] shadow-lg"
          >
            {(() => {
              const Icon = ICONS[toast.type] || Info;
              return (
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    toast.type === 'error' ? 'text-[#E4573D]' : 'text-[#F5F3EE]'
                  }`}
                />
              );
            })()}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="ml-1 p-0.5 text-[#A9A49A] transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
