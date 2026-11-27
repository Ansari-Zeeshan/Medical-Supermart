import React from 'react';
import {
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Clock,
  Lock
} from 'lucide-react';
import { PublicNavKey } from './types.js';
import { useCmsContent } from './cmsStore.js';

interface PublicFooterProps {
  onNavigate: (tab: PublicNavKey) => void;
  onSwitchToStaffTerminal: () => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({
  onNavigate,
  onSwitchToStaffTerminal
}) => {
  const cms = useCmsContent();
  const cf = cms.contactFooter;

  return (
    <footer className="w-full bg-[#18181C] text-gray-300 pt-16 pb-8 text-xs border-t border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* 3-Column Responsive Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* Column 1: Brand, About & Social Icons (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center font-bold shadow-md shadow-[#F4C24A]/20">
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xl font-extrabold text-white font-heading tracking-tight">
                  {cf.brandName}
                </span>
                <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {cf.brandBadge}
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              {cf.brandTagline}
            </p>

            {/* Statutory Pharmacy Licensing Credentials */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1 text-[11px] text-gray-300">
              <p className="font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Statutory Pharmacy Credentials:
              </p>
              <p className="font-mono text-[10px] text-gray-300">
                Drug Licenses: <strong className="text-white">{cf.drugLicenses}</strong>
              </p>
              <p className="text-[10px] text-gray-300">
                PCI Pharmacist Registration: <strong className="text-white">{cf.pciRegistration}</strong>
              </p>
            </div>

            {/* Social Media Link Icons: Instagram, Facebook, X, LinkedIn */}
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#F4C24A] text-gray-300 hover:text-[#1F1F24] flex items-center justify-center transition-all cursor-pointer group"
                title="Instagram"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:text-[#1F1F24] transition-colors">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#F4C24A] text-gray-300 hover:text-[#1F1F24] flex items-center justify-center transition-all cursor-pointer group"
                title="Facebook"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" className="group-hover:text-[#1F1F24] transition-colors">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#F4C24A] text-gray-300 hover:text-[#1F1F24] flex items-center justify-center transition-all cursor-pointer group"
                title="X (Twitter)"
                aria-label="X"
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" className="group-hover:text-[#1F1F24] transition-colors">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#F4C24A] text-gray-300 hover:text-[#1F1F24] flex items-center justify-center transition-all cursor-pointer group"
                title="LinkedIn"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" className="group-hover:text-[#1F1F24] transition-colors">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-heading">
              Quick Links
            </h4>

            <ul className="space-y-2.5 text-xs text-gray-400">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Home</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('products')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Product Catalog</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>About Us</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Contact Pharmacist Desk</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('announcements')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Health Blogs & News</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Store Gallery & Events</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('faq')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Frequently Asked Questions</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('terms')}
                  className="hover:text-white hover:translate-x-1 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Terms & Conditions</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Get in Touch — Address & Store Contact (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-heading">
              Get in Touch
            </h4>

            <div className="space-y-3 text-xs text-gray-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F4C24A] shrink-0 mt-0.5" />
                <span>{cf.address}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href={`mailto:${cf.email}`} className="hover:text-white transition-colors">
                  {cf.email}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <a
                  href={`tel:${cf.phone.replace(/\s+/g, '')}`}
                  className="font-mono font-bold text-white hover:text-[#F4C24A] transition-colors"
                >
                  {cf.phone} (24/7 Helpline)
                </a>
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-semibold">Store Dispensing Hours:</p>
                  <p className="text-[11px] text-gray-400">{cf.hours}</p>
                  <p className="text-[10px] text-emerald-400 font-bold">
                    Emergency: {cf.emergencyPhone}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Staff Terminal Trigger */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
          <div>
            © 2026 Mediseba Healthcare Pvt. Ltd. All rights reserved. • Dispensing strictly adheres to the Drugs and Cosmetics Act, 1940.
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('terms')}
              className="hover:text-gray-300 transition-colors cursor-pointer"
            >
              Statutory Compliance
            </button>
            <span>•</span>
            <button
              onClick={() => onNavigate('privacy')}
              className="hover:text-gray-300 transition-colors cursor-pointer"
            >
              Data Privacy
            </button>
            <span>•</span>
            <button
              onClick={onSwitchToStaffTerminal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-[#F4C24A] text-amber-300 hover:text-[#1F1F24] border border-amber-500/30 text-[10px] font-bold transition-all cursor-pointer"
              title="Restricted Internal Operations Console"
            >
              <Lock className="w-3 h-3" />
              <span>Staff Portal</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
