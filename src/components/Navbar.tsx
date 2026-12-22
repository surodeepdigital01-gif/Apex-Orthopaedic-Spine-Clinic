import { useState } from 'react';
import { Menu, X, MessageSquare } from 'lucide-react';
import { TopDemoBar } from './TopDemoBar';

interface NavbarProps {
  onBookClick: () => void;
  onWhatsAppDeskClick: () => void;
  onVoiceDeskClick?: () => void;
  onStudioDeskClick?: () => void;
  onRevenueDeskClick?: () => void;
}

const NAV_LINKS = [
  { label: 'Treatments', href: '#treatments' },
  { label: 'Lead Surgeon', href: '#lead-surgeon' },
  { label: 'Patient Journey', href: '#patient-journey' },
  { label: 'Clinic Timings', href: '#timings' },
];

export function Navbar({
  onBookClick,
  onWhatsAppDeskClick,
  onVoiceDeskClick,
  onStudioDeskClick,
  onRevenueDeskClick,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="no-print sticky top-0 z-50 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-slate-200/80">
      <TopDemoBar
        onScrollToWhatsApp={onWhatsAppDeskClick}
        onScrollToVoice={onVoiceDeskClick}
        onScrollToStudio={onStudioDeskClick}
        onScrollToRevenue={onRevenueDeskClick}
      />

      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single-line Brand Wordmark with Spine/Cross Mark */}
        <a
          href="#"
          className="inline-flex items-center gap-2.5 text-[#0B192C] whitespace-nowrap shrink-0 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-md"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#0B192C" />
            <path
              d="M16 7V25M11.5 11.5C13.5 11.5 18.5 11.5 20.5 11.5M10.5 16C13.5 16 18.5 16 21.5 16M12 20.5C14 20.5 18 20.5 20 20.5"
              stroke="#14B8A6"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-serif font-semibold text-[15px] sm:text-base xl:text-lg tracking-tight text-[#0B192C] whitespace-nowrap">
            Apex Orthopaedic &amp; Spine Clinic
          </span>
        </a>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#0B192C] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 xl:gap-3 shrink-0">
          <button
            type="button"
            onClick={onWhatsAppDeskClick}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-[#0F766E] hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>WhatsApp Desk</span>
          </button>

          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center px-3.5 xl:px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0B5D56] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F766E]"
          >
            Book OPD Consultation
          </button>

          {/* Mobile Menu Toggle (>= 44px touch target) */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#0B192C] hover:bg-slate-200/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF9F6] border-t border-slate-200 px-4 py-4 space-y-3">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-slate-200/50 rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBookClick();
              }}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#0B5D56] rounded-lg transition-colors cursor-pointer"
            >
              Book OPD Consultation
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onWhatsAppDeskClick();
              }}
              className="w-full py-3 px-4 text-sm font-semibold text-[#0F766E] border border-[#0F766E]/30 bg-white hover:bg-slate-50 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Desk</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
