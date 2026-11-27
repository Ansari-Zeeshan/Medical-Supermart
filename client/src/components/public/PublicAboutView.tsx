import React from 'react';
import {
  ShieldCheck,
  Award,
  HeartPulse,
  Truck,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  PhoneCall,
  Sparkles,
  Building2,
  BadgeCheck,
  Star,
  Quote,
  MapPin,
  Mail,
  Phone
} from 'lucide-react';
import { AnimatedCounter } from '../common/AnimatedCounter.js';
import { PageBanner } from '../common/PageBanner.js';
import { PublicContactCallout } from './PublicContactCallout.js';
import { useCmsContent } from './cmsStore.js';

interface PublicAboutViewProps {
  onNavigateToProducts: () => void;
  onOpenContact: () => void;
  onNavigateToHome?: () => void;
}

export const PublicAboutView: React.FC<PublicAboutViewProps> = ({
  onNavigateToProducts,
  onOpenContact,
  onNavigateToHome
}) => {
  const cms = useCmsContent();
  const teamMembers = cms.about.teamMembers;
  const milestones = cms.about.milestones;

  const advantages = [
    {
      title: 'Highly Secured Formulations',
      desc: 'All medicines carry tamper-evident manufacturer holograms, verified batch numbers, and digital tax receipts.',
      icon: ShieldCheck,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    {
      title: 'Trusted Clinical Pharmacists',
      desc: 'Our registered pharmacists review every single prescription, verify dosages, and call patients if alternatives are needed.',
      icon: Users,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
    },
    {
      title: 'Exclusive Chronic Refill Savings',
      desc: 'Subscribe to hypertension, diabetes, or asthma therapy plans and enjoy up to 25% price lock and free delivery.',
      icon: Sparkles,
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
    },
    {
      title: 'Free 24/7 Clinical Support',
      desc: 'Have queries regarding medication interactions or missed doses? Our helpline is active 7 days a week.',
      icon: PhoneCall,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
    }
  ];

  return (
    <div className="space-y-12 sm:space-y-16 transition-colors">
      {/* 1. Common Unified Page Banner */}
      <PageBanner
        badgeText={cms.about.bannerBadge}
        badgeIcon={<Building2 className="w-3.5 h-3.5" />}
        title={cms.about.bannerTitle}
        breadcrumbLabel="About Us"
        onNavigateToHome={onNavigateToHome || onNavigateToProducts}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* 2. "Who We Are?" & "How We Do It?" Dual Story Sections (From hirelabour reference) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          {/* Card 1: Who We Are? */}
          <div className="p-8 sm:p-10 rounded-[32px] bg-[var(--card)] border border-[var(--edge)] shadow-sm space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center font-bold">
                <Building2 className="w-6 h-6 stroke-[2.2]" />
              </div>

              <h2 className="text-2xl font-extrabold text-[var(--ink)] font-heading">
                {cms.about.storyTitle}
              </h2>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                {cms.about.storyParagraph1}
              </p>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                {cms.about.storyParagraph2}
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--hair)] flex items-center gap-3 text-xs font-bold text-[var(--ink)]">
              <BadgeCheck className="w-4 h-4 text-emerald-500" />
              <span>Drug Licenses: {cms.contactFooter.drugLicenses}</span>
            </div>
          </div>

          {/* Card 2: How We Do It? */}
          <div className="p-8 sm:p-10 rounded-[32px] bg-[var(--card)] border border-[var(--edge)] shadow-sm space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <HeartPulse className="w-6 h-6 stroke-[2.2]" />
              </div>

              <h2 className="text-2xl font-extrabold text-[var(--ink)] font-heading">
                How We Do It?
              </h2>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                Every prescription received online or at our counter undergoes a rigorous <strong>3-Stage Pharmacovigilance Protocol</strong>:
              </p>

              <ul className="space-y-2 text-xs sm:text-sm text-[var(--muted)]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Prescription Verification:</strong> Registered medical council doctor validation & dosage calculation.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Cold-Chain Tracking:</strong> Insulin, vaccines, and biologics maintained within 2°C–8°C insulated pods.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>FEFO Dispatch:</strong> First-Expiry-First-Out picking to guarantee minimum 18-month shelf-life.</span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[var(--hair)] flex items-center gap-3 text-xs font-bold text-[var(--ink)]">
              <Truck className="w-4 h-4 text-blue-500" />
              <span>2-Hour Neighborhood Delivery Guarantee</span>
            </div>
          </div>

        </div>

        {/* 3. Key Numerical Milestones with Animated Counters (Inspired by hirelabour counter section) */}
        <div className="p-8 sm:p-10 rounded-[32px] bg-[#1F1F24] text-white shadow-xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
            {milestones.map(m => (
              <div key={m.label} className="space-y-1.5">
                <div className="text-3xl sm:text-5xl font-black text-[#F4C24A] font-heading tracking-tight">
                  <AnimatedCounter target={m.target} suffix={m.suffix} />
                </div>
                <div className="text-xs sm:text-sm font-bold text-white">
                  {m.label}
                </div>
                <div className="text-[10px] sm:text-xs text-white/60">
                  {m.sub}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. "Our Clinical Professionals" Team Showcase (From hirelabour reference) */}
        <div className="space-y-8">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="px-3 py-1 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-bold text-xs uppercase tracking-wider">
              Clinical Leadership
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
              Our Professional Team
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Licensed healthcare practitioners dedicated to clinical dispensing, cold-chain safety, and patient counsel.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map(member => (
              <div
                key={member.name}
                className="group relative rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Photo Container */}
                  <div className="w-full aspect-[4/5] overflow-hidden bg-black/5 dark:bg-white/5 relative">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                    <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-[#1F1F24]/90 backdrop-blur-md text-[10px] font-mono font-bold text-[#F4C24A]">
                      {member.license}
                    </span>
                  </div>

                  {/* Member Details */}
                  <div className="p-5 space-y-2">
                    <h3 className="text-base font-bold text-[var(--ink)] group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors">
                      {member.name}
                    </h3>
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {member.role}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] font-medium">
                      {member.qualification} • {member.experience}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] leading-relaxed pt-1">
                      {member.bio}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    onClick={onOpenContact}
                    className="w-full py-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] font-bold text-[11px] transition-colors cursor-pointer"
                  >
                    Consult Pharmacist
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. "Our Advantages" 4-Card Service Feature Grid (From hirelabour reference) */}
        <div className="space-y-8">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
              Safety Guarantees
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
              Our Clinical Advantages
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Built on pharmaceutical compliance, statutory audits, and genuine healthcare care.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {advantages.map(a => {
              const Icon = a.icon;
              return (
                <div
                  key={a.title}
                  className="p-6 rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-xl hover:-translate-y-1 transition-all space-y-3"
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${a.color}`}>
                    <Icon className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h3 className="text-base font-bold text-[var(--ink)] tracking-tight">
                    {a.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {a.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6. "Have Any Query? Feel Free to Contact / Get in Touch" Callout Banner (From reference) */}
        <PublicContactCallout onGetInTouchClick={onOpenContact} />

      </div>
    </div>
  );
};
