import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ConditionExplorer } from './components/ConditionExplorer';
import { TreatmentPathways } from './components/TreatmentPathways';
import { AuthorityPillars } from './components/AuthorityPillars';
import { WhatsAppConciergeSection } from './components/WhatsAppConciergeSection';
import { VoiceReceptionistSection } from './components/VoiceReceptionistSection';
import { AuthorityStudioSection } from './components/AuthorityStudioSection';
import { RevenueEngineSection } from './components/RevenueEngineSection';
import { BookingSection } from './components/BookingSection';
import { FaqSection } from './components/FaqSection';
import { TimingsAndFooter } from './components/TimingsAndFooter';
import { FloatingWhatsAppLauncher } from './components/FloatingWhatsAppLauncher';

export default function App() {
  const [selectedPainAreaPreset, setSelectedPainAreaPreset] = useState<string>('');
  const [selectedDayPreset, setSelectedDayPreset] = useState<
    'Today' | 'Tomorrow' | 'Saturday' | null
  >(null);
  const [selectedTimeSlotPreset, setSelectedTimeSlotPreset] = useState<string>('');

  const scrollToBooking = (options?: {
    painArea?: string;
    day?: 'Today' | 'Tomorrow' | 'Saturday';
    timeSlot?: string;
  }) => {
    if (options?.painArea) {
      setSelectedPainAreaPreset(options.painArea);
    }
    if (options?.day) {
      setSelectedDayPreset(options.day);
    }
    if (options?.timeSlot) {
      setSelectedTimeSlotPreset(options.timeSlot);
    }
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToPillar = (targetId: string) => {
    if (targetId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToWhatsApp = () => scrollToPillar('pillar-02-whatsapp');
  const scrollToVoice = () => scrollToPillar('pillar-03-voice');
  const scrollToStudio = () => scrollToPillar('pillar-04-studio');
  const scrollToRevenue = () => scrollToPillar('pillar-05-revenue');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0B192C]">
        <Navbar
          onBookClick={() => scrollToBooking()}
          onWhatsAppDeskClick={scrollToWhatsApp}
          onVoiceDeskClick={scrollToVoice}
          onStudioDeskClick={scrollToStudio}
          onRevenueDeskClick={scrollToRevenue}
        />
        <main className="flex-1">
          <HeroSection
            onBookSlotClick={(opts) => scrollToBooking(opts)}
            onWhatsAppTriageClick={scrollToWhatsApp}
          />
          <ConditionExplorer
            onReserveSlot={(painArea) => scrollToBooking({ painArea })}
          />
          <TreatmentPathways
            onBookAssessment={(painArea) => scrollToBooking({ painArea })}
          />
          <AuthorityPillars />
          <WhatsAppConciergeSection onJumpToBooking={scrollToBooking} />
          <VoiceReceptionistSection
            onJumpToWhatsApp={scrollToWhatsApp}
            onJumpToBooking={() => scrollToBooking()}
          />
          <AuthorityStudioSection
            onJumpToVoice={scrollToVoice}
            onJumpToBooking={() => scrollToBooking()}
            onJumpToWhatsApp={scrollToWhatsApp}
          />
          <RevenueEngineSection onJumpToPillar={scrollToPillar} />
          <BookingSection
            selectedPainAreaPreset={selectedPainAreaPreset}
            selectedDayPreset={selectedDayPreset}
            selectedTimeSlotPreset={selectedTimeSlotPreset}
          />
          <FaqSection onBookClick={() => scrollToBooking()} />
        </main>
        <TimingsAndFooter />
        <FloatingWhatsAppLauncher onClick={scrollToWhatsApp} />
      </div>
    </MotionConfig>
  );
}
