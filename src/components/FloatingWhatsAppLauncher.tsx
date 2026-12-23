import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppLauncherProps {
  onClick: () => void;
}

export function FloatingWhatsAppLauncher({ onClick }: FloatingWhatsAppLauncherProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [inWhatsAppSection, setInWhatsAppSection] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolledPastHero(window.scrollY > 500);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const target = document.getElementById('pillar-02-whatsapp');
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInWhatsAppSection(entry.isIntersecting);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const visible = scrolledPastHero && !inWhatsAppSection;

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
          className="no-print fixed bottom-4 right-4 z-40 w-11 h-11 rounded-full bg-[#0F766E] hover:bg-[#0B5D56] text-white shadow-lg shadow-[#0B192C]/25 border border-white/20 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F766E]"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
