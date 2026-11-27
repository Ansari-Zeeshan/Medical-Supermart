import React, { useState } from 'react';
import { ShieldCheck, FileText, Lock, CheckCircle2 } from 'lucide-react';
import { PageBanner } from '../common/PageBanner.js';

interface PublicLegalProps {
  initialTab?: 'terms' | 'privacy';
  onNavigateToHome?: () => void;
}

export const PublicLegal: React.FC<PublicLegalProps> = ({
  initialTab = 'terms',
  onNavigateToHome
}) => {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>(initialTab);

  return (
    <div className="w-full space-y-10">
      <PageBanner
        badgeText="Statutory Compliance & Legal Policies"
        badgeIcon={<ShieldCheck className="w-3.5 h-3.5" />}
        title={activeTab === 'terms' ? 'TERMS & CONDITIONS' : 'PRIVACY POLICY'}
        breadcrumbLabel={activeTab === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
        onNavigateToHome={onNavigateToHome}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-6">
      <p className="text-xs text-[var(--muted)]">
        Governed under the Drugs and Cosmetics Act 1940, Pharmacy Act 1948, and Digital Personal Data Protection Act 2023.
      </p>

      {/* Tabs */}
      <div className="flex p-1 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] max-w-xs text-xs font-bold">
        <button
          onClick={() => setActiveTab('terms')}
          className={`flex-1 py-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'terms' ? 'bg-[var(--card-solid)] text-[var(--ink)] shadow-xs' : 'text-[var(--muted)]'
          }`}
        >
          Terms of Service
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex-1 py-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'privacy' ? 'bg-[var(--card-solid)] text-[var(--ink)] shadow-xs' : 'text-[var(--muted)]'
          }`}
        >
          Privacy Policy
        </button>
      </div>

      {/* Content */}
      <div className="wharf-card p-6 sm:p-10 rounded-[28px] border border-[var(--edge)] text-xs sm:text-sm text-[var(--ink)] leading-relaxed space-y-6 shadow-[var(--shadow)]">
        {activeTab === 'terms' ? (
          <>
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">1. Statutory Pharmacy Dispensation & Verification</h3>
              <p className="text-[var(--muted)]">
                Mediseba Pharmacy operates as a fully licensed pharmaceutical establishment under Maharashtra Drug License Numbers <strong>MH-20B-99214</strong> and <strong>MH-21B-99215</strong>. All medications classified under Schedule H, Schedule H1, and Schedule X of the Drugs and Cosmetics Rules 1945 strictly require a valid, non-expired prescription authored by a Registered Medical Practitioner (RMP).
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">2. Prescription Audit & Cancellation Rights</h3>
              <p className="text-[var(--muted)]">
                Our licensed pharmacists reserve the statutory right to withhold dispensation and cancel orders if a submitted prescription is illegible, displays altered dates or quantities, appears forged, or violates statutory clinical dosage ceilings. In such cases, 100% of the paid tender is refunded to the original payment channel.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">3. Cold-Chain & Non-Returnable Drug Categories</h3>
              <p className="text-[var(--muted)]">
                Under Good Distribution Practice (GDP) standards, medicines that require refrigerated cold-chain maintenance (such as insulins, vaccines, and eye drops), opened consumable goods, and customized unit-dose blisters are non-returnable once custody has been delivered. Tamper-evident OTC daily goods can be returned within 7 days.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">4. Emergency Medical Disclaimer</h3>
              <p className="text-[var(--muted)]">
                The content provided on Mediseba Supermart (including our blogs, chatbot, and product descriptions) is intended solely for educational and informational purposes. It does not replace emergency clinical consultation, medical diagnosis, or personalized physician treatment. In life-threatening emergencies, immediately call national ambulance services (108/112).
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">1. Patient Health Information (PHI) Confidentiality</h3>
              <p className="text-[var(--muted)]">
                We treat all prescription uploads, doctor consultations, diagnosed medication histories, and delivery destination details as strictly confidential Protected Health Information (PHI). Mediseba strictly adheres to India’s Digital Personal Data Protection Act 2023 (DPDP) and DISHA guidelines.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">2. Zero Commercial Data Brokering</h3>
              <p className="text-[var(--muted)]">
                We will never sell, lease, rent, or trade your prescription records, diagnostic test results, or contact information to pharmaceutical marketing brokers, data aggregators, or third-party advertising syndicates. Your health data is used exclusively to dispense medications safely and fulfill your deliveries.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">3. Bank-Grade 256-Bit SSL Encryption</h3>
              <p className="text-[var(--muted)]">
                All transmissions between your web browser and our servers are encrypted using TLS 1.3 with AES-256 cipher suites. Payment processing is completely tokenized and handled through RBI-regulated payment aggregators; Mediseba never stores your raw card numbers or UPI PINs.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-[var(--ink)]">4. Right to Data Rectification & Deletion</h3>
              <p className="text-[var(--muted)]">
                Subject to mandatory statutory drug register retention periods under the Drugs & Cosmetics Act (which mandates keeping Schedule H audit records for 2 years), you have the right to request a complete archive of your stored customer records or request deletion by contacting <strong className="text-[var(--ink)]">privacy@mediseba.com</strong>.
              </p>
            </div>
          </>
        )}
      </div>
      </div>
    </div>
  );
};
