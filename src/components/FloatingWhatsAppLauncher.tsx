import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppLauncherProps {
  onClick: () => void;
}

export function FloatingWhatsAppLauncher({ onClick }: FloatingWhatsAppLauncherProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 500);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.18 }}
          onClick={onClick}
          aria-label="Jump to Pillar 02 WhatsApp Concierge Demo"
          title="Open 24/7 WhatsApp Concierge Demo"
          className="no-print fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#0F766E] hover:bg-[#0B5D56] text-white shadow-lg shadow-[#0B192C]/25 border border-white/20 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F766E]"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
