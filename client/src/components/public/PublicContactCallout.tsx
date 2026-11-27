import React from 'react';
import {
  MessageSquare,
  PhoneCall,
  ArrowRight,
  Clock,
  Sparkles,
  ShieldCheck,
  MessageCircle
} from 'lucide-react';

interface PublicContactCalloutProps {
  onGetInTouchClick: () => void;
}

export const PublicContactCallout: React.FC<PublicContactCalloutProps> = ({
  onGetInTouchClick
}) => {
  return (
    <section className="relative my-10 overflow-hidden rounded-[32px] bg-gradient-to-r from-[#123830] via-[#103029] to-[#0A201B] text-white p-8 sm:p-10 shadow-2xl border border-emerald-900/40">
      {/* Decorative ambient radial glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#F4C24A]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        
        {/* Left Column: Heading & Subtitle */}
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-emerald-200 text-xs font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#F4C24A]" />
            <span>24/7 Clinical Care Helpline & Prescription Desk</span>
          </div>

          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading leading-tight tracking-tight">
            Have Any Health or Medicine Query? <br className="hidden sm:inline" />
            <span className="text-[#F4C24A]">Feel Free to Get in Touch!</span>
          </h3>

          <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed font-normal">
            Whether you need dosage guidance, doctor prescription verification, chronic refill assistance, or generic substitution advice—our registered B.Pharm pharmacists are ready to help you 7 days a week.
          </p>
        </div>

        {/* Right Column: Get in Touch Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={onGetInTouchClick}
            className="px-7 py-3.5 rounded-2xl bg-[#F4C24A] hover:bg-[#eab339] text-[#1F1F24] font-bold text-xs sm:text-sm shadow-xl shadow-[#F4C24A]/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Get in Touch</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          <a
            href="https://wa.me/919820011111?text=Hello%20Mediseba%20Pharmacy,%20I%20have%20an%20inquiry%20about..."
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3.5 rounded-2xl bg-white/15 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold text-xs sm:text-sm active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>WhatsApp Care</span>
          </a>
        </div>

      </div>
    </section>
  );
};
