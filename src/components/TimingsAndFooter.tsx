import { useState } from 'react';
import { MapPin, Clock, ShieldAlert, ArrowUpRight, Copy, Check } from 'lucide-react';
import { CLINIC_LOCATIONS, MAIN_SITE_URL } from '../data/clinicData';

export function TimingsAndFooter() {
  const [activeLocationIdx, setActiveLocationIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedLocation = CLINIC_LOCATIONS[activeLocationIdx];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="no-print">
      <section id="timings" className="py-20 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: OPD Hours & Salt Lake / Park Street Location Card */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#0F766E] tracking-wide mb-2">
                  Consultation Timings &amp; Clinic Hubs
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B192C] tracking-tight">
                  OPD Hours &amp; Kolkata Locations
                </h2>
              </div>

              {/* OPD Hours Table */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0B192C] mb-4">
                  <Clock className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                  <span>Weekly OPD Schedule (Mon – Sat)</span>
                </div>

                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <dt className="font-medium text-[#0B192C]">Morning OPD (Salt Lake)</dt>
                    <dd className="font-mono text-slate-700 tabular-nums">
                      Mon – Sat · 10:30 AM – 1:30 PM
                    </dd>
                  </div>
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <dt className="font-medium text-[#0B192C]">Evening OPD (Salt Lake)</dt>
                    <dd className="font-mono text-slate-700 tabular-nums">
                      Mon – Sat · 5:00 PM – 8:30 PM
                    </dd>
                  </div>
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <dt className="font-medium text-[#0B192C]">Park Street Annex</dt>
                    <dd className="font-mono text-slate-700 tabular-nums">
                      Tue, Thu, Sat · 2:00 PM – 4:30 PM
                    </dd>
                  </div>
                  <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <dt className="font-medium text-slate-600">Sunday &amp; Acute Fracture</dt>
                    <dd className="text-xs sm:text-sm text-slate-600">
                      Closed for routine OPD · Trauma triage directed to nearest ER
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Salt Lake / Park Street Location Switcher Card */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0B192C]">
                    <MapPin className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                    <span>Map Pack Location Preview</span>
                  </div>

                  <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start">
                    {CLINIC_LOCATIONS.map((loc, idx) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => setActiveLocationIdx(idx)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          activeLocationIdx === idx
                            ? 'bg-white text-[#0B192C] shadow-xs'
                            : 'text-slate-600 hover:text-[#0B192C]'
                        }`}
                      >
                        {idx === 0 ? 'Salt Lake' : 'Park Street'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-base text-[#0B192C]">
                      {selectedLocation.name}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{selectedLocation.address}</p>
                    <p className="text-xs text-[#0F766E] font-medium mt-1.5">
                      {selectedLocation.landmark}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(selectedLocation.id, selectedLocation.address)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B192C] bg-[#FAF9F6] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedId === selectedLocation.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href={selectedLocation.mapsQuery}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <span>Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: NMC Ethical Disclosure & Sample Demo Notice */}
            <div className="lg:col-span-5 space-y-6 lg:pt-12">
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0B192C] mb-4">
                  <ShieldAlert
                    className="w-4 h-4 text-[#0F766E] shrink-0"
                    aria-hidden="true"
                  />
                  <span>NMC Ethical Disclosure &amp; Patient Notice</span>
                </div>

                <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
                  <p>
                    <strong className="font-semibold text-[#0B192C]">
                      Educational information only; diagnosis requires in-person clinical
                      examination.
                    </strong>{' '}
                    Treatment pathways, physiotherapy timelines, and surgical indications shown on
                    this website are general clinical guidelines and do not substitute an
                    orthopaedic consultation or imaging review.
                  </p>
                  <p>
                    In strict adherence to National Medical Commission (NMC) Registered Medical
                    Practitioner ethics, this clinic does not publish solicited patient
                    testimonials, before-and-after outcome guarantees, or promotional surgical
                    discounts.
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-200/80 text-xs text-slate-500 leading-relaxed">
                  <strong className="font-semibold text-[#0B192C]">Sample Clinic Demo:</strong>{' '}
                  &ldquo;Apex Orthopaedic &amp; Spine Clinic&rdquo; and Dr. A. Chatterjee are
                  representative demonstration entities showcasing{' '}
                  <strong className="font-semibold text-[#0B192C]">
                    Pillar 01: Authority Clinic Website
                  </strong>{' '}
                  architecture by Clinic Growth Helpers.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Clinical Navy Footer */}
      <footer className="bg-[#0B192C] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm">
          <div>
            <div className="font-serif font-semibold text-white text-base mb-1">
              Apex Orthopaedic &amp; Spine Clinic
            </div>
            <p className="text-slate-400 text-xs">
              © {new Date().getFullYear()} Apex Orthopaedic &amp; Spine Clinic (Sample Clinic
              Demo · Kolkata). All rights reserved.
            </p>
          </div>

          <a
            href={MAIN_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#14B8A6] hover:text-white transition-colors whitespace-nowrap"
          >
            <span>Engineered by Clinic Growth Helpers · Pillar 01 Authority Website</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  );
}
