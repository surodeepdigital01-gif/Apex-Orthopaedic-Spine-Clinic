import { useState, useEffect, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  MapPin,
  MessageSquare,
  Calendar,
  Clock,
  FileCheck2,
  ArrowRight,
  Copy,
  Check,
  RotateCcw,
  Printer,
  UserCheck,
} from 'lucide-react';
import {
  VISIT_TYPES,
  BOOKING_DAYS,
  TIME_SLOTS,
  PAIN_AREAS,
  CLINIC_LOCATIONS,
  WHATSAPP_DEMO_NUMBER,
} from '../data/clinicData';

interface BookingSectionProps {
  selectedPainAreaPreset: string;
  selectedDayPreset: 'Today' | 'Tomorrow' | 'Saturday' | null;
  selectedTimeSlotPreset?: string;
}

interface ConfirmedBooking {
  bookingId: string;
  visitType: string;
  day: string;
  timeSlot: string;
  patientName: string;
  whatsappNumber: string;
  painArea: string;
  branchIndex: number;
}

export function BookingSection({
  selectedPainAreaPreset,
  selectedDayPreset,
  selectedTimeSlotPreset,
}: BookingSectionProps) {
  const [visitType, setVisitType] = useState<string>(VISIT_TYPES[0]);
  const [day, setDay] = useState<string>(BOOKING_DAYS[0]);
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[1].time);
  const [patientName, setPatientName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [painArea, setPainArea] = useState<string>(PAIN_AREAS[0]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<ConfirmedBooking | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  useEffect(() => {
    if (selectedPainAreaPreset) {
      setPainArea(selectedPainAreaPreset);
      setConfirmedBooking(null);
    }
  }, [selectedPainAreaPreset]);

  useEffect(() => {
    if (selectedDayPreset) {
      setDay(selectedDayPreset);
      if (selectedDayPreset === 'Today' && !selectedTimeSlotPreset) {
        setTimeSlot('6:15 PM');
      }
      setConfirmedBooking(null);
    }
  }, [selectedDayPreset, selectedTimeSlotPreset]);

  useEffect(() => {
    if (selectedTimeSlotPreset) {
      setTimeSlot(selectedTimeSlotPreset);
      setConfirmedBooking(null);
    }
  }, [selectedTimeSlotPreset]);

  const displayedSlots = TIME_SLOTS.map((slot) => {
    if (selectedTimeSlotPreset === '5:30 PM' && slot.time === '4:30 PM') {
      return { time: '5:30 PM', period: 'Evening OPD', status: 'Priority slot' };
    }
    if (selectedTimeSlotPreset === '7:00 PM' && slot.time === '7:30 PM') {
      return { time: '7:00 PM', period: 'Evening OPD', status: 'Priority slot' };
    }
    return slot;
  });

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = patientName.trim();
    const digitsOnly = whatsappNumber.replace(/\D/g, '');
    const normalizedPhone =
      digitsOnly.length === 12 && digitsOnly.startsWith('91')
        ? digitsOnly.slice(2)
        : digitsOnly;

    if (trimmedName.length < 2) {
      setErrorMessage('Please enter the patient’s full name (at least 2 characters).');
      return;
    }

    if (normalizedPhone.length !== 10) {
      setErrorMessage('Please enter a valid 10-digit WhatsApp mobile number (+91).');
      return;
    }

    setErrorMessage(null);
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const branchIndex = day === 'Saturday' && timeSlot === '4:30 PM' ? 1 : 0;

    setConfirmedBooking({
      bookingId: `APX-26-${randomCode}`,
      visitType,
      day,
      timeSlot,
      patientName: trimmedName,
      whatsappNumber: `+91 ${normalizedPhone.slice(0, 5)} ${normalizedPhone.slice(5)}`,
      painArea,
      branchIndex,
    });
  };

  const handleCopyAddress = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      setCopiedAddress(false);
    }
  };

  const activeBranch = confirmedBooking
    ? CLINIC_LOCATIONS[confirmedBooking.branchIndex]
    : CLINIC_LOCATIONS[0];

  const whatsappShareUrl = confirmedBooking
    ? `https://wa.me/${WHATSAPP_DEMO_NUMBER}?text=${encodeURIComponent(
        `Hello Apex Orthopaedic Desk, confirming OPD Token ${confirmedBooking.bookingId}:\nPatient: ${confirmedBooking.patientName}\nVisit: ${confirmedBooking.visitType}\nSlot: ${confirmedBooking.day} at ${confirmedBooking.timeSlot}\nConcern: ${confirmedBooking.painArea}`
      )}`
    : '#';

  return (
    <section id="booking" className="py-20 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="no-print max-w-2xl mb-10">
          <p className="text-xs font-semibold text-[#0F766E] tracking-wide mb-2">
            Instant OPD &amp; WhatsApp Triage
          </p>
          <h2
            className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight leading-tight mb-3"
            style={{ textWrap: 'balance' }}
          >
            1-Tap OPD Slot Reservation &amp; Instant Token
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Select your consultation type, preferred day, and time below. Generate an instant OPD
            token with Google Maps directions and pre-visit preparation checklist.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!confirmedBooking ? (
            <motion.form
              key="booking-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleConfirmBooking}
              noValidate
              className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                {/* Left Side: Interactive Slot Picker */}
                <div className="lg:col-span-7 space-y-7">
                  {/* Step 1: Visit Type */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B192C] mb-3">
                      01. Choose Visit Type
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {VISIT_TYPES.map((type) => {
                        const selected = visitType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setVisitType(type)}
                            className={`px-3.5 py-3 text-left text-xs sm:text-[13px] font-semibold rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                              selected
                                ? 'bg-[#0B192C] text-white border-[#0B192C]'
                                : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Day */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B192C] mb-3">
                      02. Choose Preferred Day
                    </label>
                    <div className="grid grid-cols-3 gap-2.5 max-w-md">
                      {BOOKING_DAYS.map((d) => {
                        const selected = day === d;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDay(d)}
                            className={`px-4 py-2.5 text-center text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                              selected
                                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                                : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Time Slot */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B192C] mb-3">
                      03. Choose OPD Time Slot
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {displayedSlots.map((slot) => {
                        const selected = timeSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            onClick={() => setTimeSlot(slot.time)}
                            className={`px-3.5 py-3 text-left rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                              selected
                                ? 'bg-[#0F766E]/10 border-[#0F766E] text-[#0B192C]'
                                : 'bg-[#FAF9F6] border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div className="font-mono text-sm font-semibold tabular-nums">
                              {slot.time}
                            </div>
                            <div
                              className={`text-[11px] mt-0.5 ${
                                selected ? 'text-[#0F766E] font-medium' : 'text-slate-500'
                              }`}
                            >
                              {slot.status}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Side: Clean 3-Field Quick Confirmation */}
                <div className="lg:col-span-5 pt-6 lg:pt-0 lg:pl-10 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="text-xs font-semibold text-[#0B192C]">
                      04. Patient Details for Token Confirmation
                    </div>

                    <div>
                      <label
                        htmlFor="patient-name"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Patient Name
                      </label>
                      <input
                        id="patient-name"
                        type="text"
                        required
                        placeholder="e.g., Subrata Sen"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm text-[#0B192C] bg-[#FAF9F6] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="whatsapp-number"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        WhatsApp Number (+91)
                      </label>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 text-sm font-mono text-slate-600 bg-slate-100 border border-r-0 border-slate-300 rounded-l-lg">
                          +91
                        </span>
                        <input
                          id="whatsapp-number"
                          type="tel"
                          inputMode="numeric"
                          required
                          placeholder="98300 12345"
                          value={whatsappNumber}
                          onChange={(e) => setWhatsappNumber(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B192C] bg-[#FAF9F6] border border-slate-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="pain-area"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Primary Pain Area
                      </label>
                      <select
                        id="pain-area"
                        value={painArea}
                        onChange={(e) => setPainArea(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm text-[#0B192C] bg-[#FAF9F6] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
                      >
                        {PAIN_AREAS.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                    </div>

                    {errorMessage && (
                      <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {errorMessage}
                      </p>
                    )}
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-3 font-mono tabular-nums">
                      <span>Selected Slot:</span>
                      <span className="font-semibold text-[#0B192C]">
                        {day} · {timeSlot}
                      </span>
                    </div>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#0B5D56] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F766E]"
                    >
                      <span>Generate Instant OPD Token</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <p className="text-[11px] text-slate-500 mt-2.5 text-center">
                      Demo simulation: No personal data is stored or transmitted.
                    </p>
                  </div>
                </div>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="confirmed-token"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden"
            >
              {/* Printable Digital OPD Pass Top Banner */}
              <div className="bg-[#0B192C] text-white px-6 sm:px-8 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className="w-6 h-6 text-[#14B8A6] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-mono text-[11px] font-semibold tracking-wider text-[#14B8A6]">
                      CONFIRMED DIGITAL OPD PASS · SAMPLE DEMO
                    </div>
                    <div className="font-serif text-lg sm:text-xl font-semibold text-white">
                      Apex Orthopaedic &amp; Spine Clinic · Kolkata
                    </div>
                  </div>
                </div>

                {/* QR-Style Verification Matrix + Token ID */}
                <div className="flex items-center gap-4">
                  <div className="text-left sm:text-right">
                    <div className="text-[11px] text-slate-300">Digital Token ID</div>
                    <div className="font-mono text-lg sm:text-xl font-semibold text-white tabular-nums">
                      {confirmedBooking.bookingId}
                    </div>
                  </div>
                  <div
                    aria-label="Digital OPD pass verification code"
                    className="w-12 h-12 rounded-lg bg-white p-1.5 shrink-0"
                  >
                    <svg viewBox="0 0 28 28" className="w-full h-full" fill="none" aria-hidden="true">
                      <rect x="1" y="1" width="8" height="8" rx="1" stroke="#0B192C" strokeWidth="2" />
                      <rect x="3.5" y="3.5" width="3" height="3" fill="#0F766E" />
                      <rect x="19" y="1" width="8" height="8" rx="1" stroke="#0B192C" strokeWidth="2" />
                      <rect x="21.5" y="3.5" width="3" height="3" fill="#0F766E" />
                      <rect x="1" y="19" width="8" height="8" rx="1" stroke="#0B192C" strokeWidth="2" />
                      <rect x="3.5" y="21.5" width="3" height="3" fill="#0F766E" />
                      <rect x="12" y="2" width="3" height="3" fill="#0B192C" />
                      <rect x="12" y="8" width="4" height="3" fill="#0B192C" />
                      <rect x="2" y="12" width="4" height="3" fill="#0B192C" />
                      <rect x="9" y="13" width="5" height="3" fill="#0F766E" />
                      <rect x="17" y="12" width="4" height="4" fill="#0B192C" />
                      <rect x="23" y="13" width="4" height="3" fill="#0B192C" />
                      <rect x="12" y="19" width="3" height="4" fill="#0B192C" />
                      <rect x="17" y="19" width="4" height="3" fill="#0F766E" />
                      <rect x="23" y="20" width="4" height="7" fill="#0B192C" />
                      <rect x="14" y="24" width="6" height="3" fill="#0B192C" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                {/* Confirmed Token Summary */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
                    <div>
                      <div className="text-xs text-slate-500 mb-0.5">Patient Name</div>
                      <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#0B192C]">
                        {confirmedBooking.patientName}
                      </h3>
                    </div>

                    <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200/80">
                      <UserCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="text-[11px] text-slate-500">Consulting Specialist</div>
                        <div className="text-xs sm:text-sm font-semibold text-[#0B192C]">
                          Dr. A. Chatterjee, MS (Ortho), MCh
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Appointment Metadata Grid */}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80">
                      <dt className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                        <Calendar className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                        <span>Consultation Type &amp; Concern</span>
                      </dt>
                      <dd className="font-semibold text-[#0B192C]">
                        {confirmedBooking.visitType}
                      </dd>
                      <dd className="text-xs text-slate-600 mt-0.5">
                        {confirmedBooking.painArea}
                      </dd>
                    </div>

                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80">
                      <dt className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                        <Clock className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                        <span>Confirmed Slot &amp; WhatsApp</span>
                      </dt>
                      <dd className="font-mono font-semibold text-[#0B192C] tabular-nums">
                        {confirmedBooking.day} · {confirmedBooking.timeSlot}
                      </dd>
                      <dd className="font-mono text-xs text-slate-600 tabular-nums mt-0.5">
                        {confirmedBooking.whatsappNumber}
                      </dd>
                    </div>
                  </dl>

                  {/* Pre-Visit Checklist */}
                  <div className="pt-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0B192C] mb-3">
                      <FileCheck2 className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                      <span>Pre-Visit Clinical Checklist</span>
                    </div>
                    <ul className="space-y-2 text-sm text-slate-600">
                      <li className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#0F766E] mt-0.5">
                          01.
                        </span>
                        <span>
                          Please carry prior X-ray, MRI films, or recent blood test reports for
                          same-visit comparison.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#0F766E] mt-0.5">
                          02.
                        </span>
                        <span>
                          Wear comfortable, loose clothing so the affected knee, shoulder, or spine
                          can be examined easily.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#0F766E] mt-0.5">
                          03.
                        </span>
                        <span>
                          Arrive 10 minutes before your token time at {activeBranch.name}.
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Token Actions */}
                  <div className="no-print pt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#0B5D56] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Send Token via WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#0B192C] bg-[#FAF9F6] hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-slate-600" aria-hidden="true" />
                      <span>Print OPD Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-slate-500" aria-hidden="true" />
                      <span>Book Another Slot</span>
                    </button>
                  </div>
                </div>

                {/* Google Maps Direction Preview Card */}
                <div className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-6 rounded-xl bg-[#FAF9F6] border border-slate-200/80">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-[#0B192C]">
                        Clinic Google Maps Direction Preview
                      </span>
                      <span className="font-mono text-[11px] text-[#0F766E] font-medium">
                        Kolkata
                      </span>
                    </div>

                    {/* Clean Architectural Vector Map Schematic */}
                    <div
                      aria-label="Schematic map of Salt Lake Sector I clinic location"
                      className="relative h-44 rounded-lg bg-[#EAE7DF] border border-slate-300/70 overflow-hidden mb-4"
                    >
                      <svg
                        viewBox="0 0 360 180"
                        className="w-full h-full"
                        fill="none"
                        aria-hidden="true"
                      >
                        <rect width="360" height="180" fill="#EAE7DF" />
                        {/* Road grid */}
                        <path
                          d="M0 55H360M0 122H360M88 0V180M218 0V180M305 0V180"
                          stroke="#FAF9F6"
                          strokeWidth="7"
                        />
                        <path
                          d="M35 165L160 25"
                          stroke="#D6D1C4"
                          strokeWidth="4"
                        />
                        {/* City Centre landmark */}
                        <rect
                          x="105"
                          y="70"
                          width="82"
                          height="36"
                          rx="4"
                          fill="#D8D4CA"
                        />
                        <text
                          x="146"
                          y="92"
                          textAnchor="middle"
                          fill="#475569"
                          fontSize="9"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                          fontWeight="600"
                        >
                          City Centre I
                        </text>
                        {/* Clinic Pin */}
                        <circle
                          cx="218"
                          cy="55"
                          r="18"
                          fill="#0F766E"
                          fillOpacity="0.16"
                        />
                        <circle cx="218" cy="55" r="7" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2.5" />
                        <rect
                          x="232"
                          y="40"
                          width="112"
                          height="28"
                          rx="6"
                          fill="#0B192C"
                        />
                        <text
                          x="288"
                          y="57"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                          fontWeight="600"
                        >
                          Apex Ortho Clinic
                        </text>
                      </svg>
                    </div>

                    <div className="space-y-1.5 mb-5">
                      <div className="flex items-start gap-2">
                        <MapPin
                          className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <div className="text-sm font-semibold text-[#0B192C]">
                            {activeBranch.name}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                            {activeBranch.address}
                          </p>
                          <p className="text-[11px] text-[#0F766E] font-medium mt-1">
                            {activeBranch.landmark}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-slate-200/80">
                    <a
                      href={activeBranch.mapsQuery}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <span>Open Maps Pin</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyAddress(activeBranch.address)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B192C] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
