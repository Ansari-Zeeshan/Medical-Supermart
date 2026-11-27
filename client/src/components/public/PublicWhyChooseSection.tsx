import React from 'react';
import {
  ShieldCheck,
  Award,
  Headphones,
  Percent,
  Truck,
  HeartHandshake,
  Users,
  CheckCircle2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { AnimatedCounter } from '../common/AnimatedCounter.js';

interface PublicWhyChooseSectionProps {
  onLearnMore?: () => void;
  onExploreProducts?: () => void;
}

export const PublicWhyChooseSection: React.FC<PublicWhyChooseSectionProps> = ({
  onLearnMore,
  onExploreProducts
}) => {
  const pillars = [
    {
      icon: Headphones,
      title: 'Free Clinical Support',
      tag: '24/7 Helpline',
      desc: 'Connect directly with our licensed on-duty B.Pharm pharmacists for prescription validation, drug-drug interaction checks, and generic counseling with zero consultation fee.',
      color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    {
      icon: Percent,
      title: 'Exclusive Refill Savings',
      tag: 'Up to 25% OFF',
      desc: 'Lock in predictable monthly savings on essential hypertension, diabetes, and cardiac therapy plans with guaranteed price caps and automatic zero-fee express dispatch.',
      color: 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] border-[#F4C24A]/20'
    },
    {
      icon: Users,
      title: 'Expert Clinical Team',
      tag: '15+ Years Experience',
      desc: 'Our compounding dispensary is led by university-certified pharmacists and registered clinical doctors maintaining rigorous pharmacovigilance across all dispensing counters.',
      color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20'
    },
    {
      icon: Truck,
      title: 'Trusted Cold-Chain Delivery',
      tag: '2-Hour Guarantee',
      desc: 'Specialized 2°C–8°C thermal insulation pods maintain biologics, insulin, and vaccines under constant digital data logging from our store directly to your doorstep.',
      color: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/20'
    },
    {
      icon: ShieldCheck,
      title: '100% Genuine DCGI Formulations',
      tag: 'Zero Counterfeits',
      desc: 'We procure strictly from certified WHO-GMP laboratories (Cipla, Sun Pharma, Abbott, Dr. Reddy’s) with intact manufacturer holograms and traceable digital invoices.',
      color: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/20'
    },
    {
      icon: HeartHandshake,
      title: 'Customer Satisfaction Guarantee',
      tag: '99.8% Accuracy',
      desc: 'Over 50,000 Mumbai families trust Mediseba for timely refills, zero dispensing errors, and hassle-free returns on sealed over-the-counter wellness provisions.',
      color: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20'
    }
  ];

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--hair)] pb-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] text-xs font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>Healthcare Integrity & Clinical Rigor</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
            Why Choose Mediseba?
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
            Discover why thousands of patients, consulting physicians, and neighborhood families trust our licensed pharmacy and daily supermart for their acute and chronic care needs.
          </p>
        </div>

        {onLearnMore && (
          <button
            onClick={onLearnMore}
            className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>Learn About Our Standards</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 6 Feature Advantage Cards (Adapted from hirelabour.netlify.app reference) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {pillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="p-6 sm:p-7 rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs group-hover:scale-110 transition-transform ${pillar.color}`}>
                    <Icon className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">
                    {pillar.tag}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[var(--ink)] font-heading">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--hair)] flex items-center gap-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Statutory Compliance Verified</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Numeric Milestones Strip with Smooth Animated Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--edge)] shadow-sm">
        <div className="text-center space-y-1">
          <p className="text-2xl sm:text-3xl font-extrabold text-[#86600A] dark:text-[#F4C24A] font-heading">
            <AnimatedCounter target={10000} suffix="+" />
          </p>
          <p className="text-xs font-bold text-[var(--ink)]">Genuine Formulations</p>
          <p className="text-[10px] text-[var(--muted)]">100% DCGI Approved</p>
        </div>
        <div className="text-center space-y-1 border-l border-[var(--hair)]">
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-heading">
            <AnimatedCounter target={125000} suffix="+" />
          </p>
          <p className="text-xs font-bold text-[var(--ink)]">Orders Dispensed</p>
          <p className="text-[10px] text-[var(--muted)]">Zero Dispensing Errors</p>
        </div>
        <div className="text-center space-y-1 border-l border-[var(--hair)]">
          <p className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400 font-heading">
            <AnimatedCounter target={50000} suffix="+" />
          </p>
          <p className="text-xs font-bold text-[var(--ink)]">Happy Families</p>
          <p className="text-[10px] text-[var(--muted)]">Across Mumbai Central</p>
        </div>
        <div className="text-center space-y-1 border-l border-[var(--hair)]">
          <p className="text-2xl sm:text-3xl font-extrabold text-purple-600 dark:text-purple-400 font-heading">
            <AnimatedCounter target={15} suffix="+" />
          </p>
          <p className="text-xs font-bold text-[var(--ink)]">Years Clinical Practice</p>
          <p className="text-[10px] text-[var(--muted)]">Founded by B.Pharm Pharmacists</p>
        </div>
      </div>
    </section>
  );
};
