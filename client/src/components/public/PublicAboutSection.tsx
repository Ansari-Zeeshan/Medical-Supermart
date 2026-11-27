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
  Quote
} from 'lucide-react';

interface PublicAboutSectionProps {
  onExploreProducts?: () => void;
  onContactClick?: () => void;
}

export const PublicAboutSection: React.FC<PublicAboutSectionProps> = ({
  onExploreProducts,
  onContactClick
}) => {
  const whyChooseUsCards = [
    {
      icon: PhoneCall,
      title: 'Free Pharmacist Support',
      desc: 'Connect with a certified B.Pharm specialist anytime for dosage advice, drug interactions, or generic substitute guidance at zero cost.',
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    {
      icon: Sparkles,
      title: 'Exclusive Refill Offers',
      desc: 'Save up to 25% on chronic hypertension, diabetes, and cardiac medicine subscriptions with guaranteed price lock and automated monthly delivery.',
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
    },
    {
      icon: Users,
      title: 'Expert Clinical Team',
      desc: 'Every single prescription is double-verified by licensed pharmacists against DCGI guidelines, contraindications, and cold-chain batch tracking.',
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
    },
    {
      icon: Truck,
      title: 'Trusted Cold-Chain Delivery',
      desc: 'Insulated 2°C–8°C thermo-coolers for insulin and vaccines with real-time GPS temperature logging and 2-hour neighborhood doorstep delivery.',
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
    }
  ];

  const patientTestimonials = [
    {
      name: 'Mrs. Sunita Deshpande',
      role: 'Chronic Patient (Diabetic Care Refill)',
      location: 'Worli Sea Face, Mumbai',
      rating: 5,
      review: 'Mediseba has been delivering my insulin and Glimepiride for over 3 years. The cold-chain packaging always arrives at the right temperature, and their pharmacist calls me to confirm dosage changes whenever my doctor updates my prescription.'
    },
    {
      name: 'Dr. Rajesh Kothari',
      role: 'Consulting Cardiologist & Customer',
      location: 'Pedder Road, Mumbai',
      rating: 5,
      review: 'As a physician, I regularly recommend Mediseba to my patients. Their strict adherence to genuine DCGI batch numbers, Schedule H compliance, and transparent tax invoicing sets the gold standard for pharmacy practice in Mumbai.'
    },
    {
      name: 'Priyanka Sharma',
      role: 'Mother of two (Baby Care & Supermart)',
      location: 'Mumbai Central',
      rating: 5,
      review: 'Ordering baby formula, pediatric drops, and daily grocery essentials in one go is a lifesaver. The 2-hour express delivery is genuinely reliable, especially during late-evening emergencies.'
    }
  ];

  return (
    <section className="space-y-16 py-8 transition-colors">
      
      {/* 1. Main About Us 2-Column Presentation (Inspired by hirelabour.netlify.app) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Left Column: Visual Showcase & Experience Badge */}
        <div className="lg:col-span-5 relative">
          <div className="relative rounded-[32px] overflow-hidden border border-[var(--edge)] shadow-2xl bg-[var(--card)] aspect-[4/5]">
            <img
              src="https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=800&q=80"
              alt="Mediseba Pharmacy & Clinical Dispensing Facility"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            {/* Experience Pill Overlay (Bottom) */}
            <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-[#1F1F24]/90 backdrop-blur-md border border-white/15 text-white shadow-xl space-y-1">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#F4C24A]" />
                <span className="font-extrabold text-sm tracking-tight font-heading">
                  15+ Years of Clinical Excellence
                </span>
              </div>
              <p className="text-[11px] text-white/80">
                Serving over 50,000+ satisfied families across Mumbai with 100% genuine DCGI medications.
              </p>
            </div>
          </div>

          {/* Floating Badge (Top Left) */}
          <div className="absolute -top-4 -left-4 sm:-left-6 px-4 py-2 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs shadow-xl border border-[#E5B53D] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
            <span>WHO-GMP & DCGI Certified</span>
          </div>

          {/* Floating Badge (Bottom Right) */}
          <div className="absolute -bottom-4 -right-4 sm:-right-6 px-4 py-2.5 rounded-2xl bg-[var(--card-solid)] text-[var(--ink)] font-bold text-xs shadow-xl border border-[var(--edge)] flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span>24/7 Prescription Desk</span>
          </div>
        </div>

        {/* Right Column: Narrative, Mission & Pillars */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-bold text-xs uppercase tracking-wider">
              About Mediseba Pharmacy & Supermart
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[var(--ink)] font-heading leading-tight tracking-tight">
              Your Award-Winning Neighborhood Pharmacy & Healthcare Supermart
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
            Welcome to <strong>Mediseba Pharmacy & Supermart</strong>. We are an award-winning, licensed clinical healthcare institution and neighborhood provisions hub with over 15 years of dedicated experience in Mumbai.
          </p>

          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            We provide a comprehensive range of genuine DCGI-approved formulations, temperature-logged cold-chain vaccines, chronic disease therapy plans, and daily household provisions. Whether you need an urgent prescription delivery at night or everyday baby care and organic groceries, our registered pharmacists and logistics team deliver to your doorstep within 2 hours.
          </p>

          {/* 4 Feature Checklist Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-semibold text-[var(--ink)]">
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>100% Genuine DCGI Formulations</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Insulated 2°C–8°C Cold-Chain Storage</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Free Consultation with B.Pharm Staff</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Express 2-Hour Doorstep Fulfillment</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-4">
            <button
              onClick={onExploreProducts}
              className="px-6 py-3 rounded-2xl bg-[#F4C24A] hover:bg-[#eab339] text-[#1F1F24] font-bold text-xs sm:text-sm shadow-md shadow-[#F4C24A]/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Explore Our Products & Pharmacy</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            <button
              onClick={onContactClick}
              className="px-5 py-3 rounded-2xl bg-transparent hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--edge)] text-[var(--ink)] font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-emerald-500" />
              <span>Speak with a Pharmacist</span>
            </button>
          </div>
        </div>

      </div>

      {/* 2. "Why Choose Us?" 4-Card Service Feature Grid (From hirelabour.netlify.app) */}
      <div className="space-y-6 pt-6">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            Patient Care Commitments
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
            Why Choose Mediseba?
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Built on pharmaceutical precision, transparent pricing, and rapid local delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {whyChooseUsCards.map(c => {
            const Icon = c.icon;
            return (
              <div
                key={c.title}
                className="p-6 rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-xl hover:-translate-y-1 transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${c.color} shadow-xs`}>
                    <Icon className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h4 className="text-base font-bold text-[var(--ink)] tracking-tight">
                    {c.title}
                  </h4>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {c.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Patient Reviews & Trust Proof Showcase */}
      <div className="p-8 sm:p-10 rounded-[32px] bg-gradient-to-br from-black/5 via-transparent to-black/5 dark:from-white/5 dark:via-transparent dark:to-white/5 border border-[var(--edge)] space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-amber-500">★★★★★</span>
              <span className="text-xs font-bold text-[var(--ink)]">4.9 / 5.0 Rated by 50,000+ Customers</span>
            </div>
            <h4 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading">
              What Our Patients & Doctors Say
            </h4>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Verified Customer Reviews</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {patientTestimonials.map(t => (
            <div
              key={t.name}
              className="p-6 rounded-3xl bg-[var(--card-solid)] border border-[var(--edge)] shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <Quote className="w-6 h-6 text-[#F4C24A] opacity-70" />
                <p className="text-xs text-[var(--ink)] leading-relaxed italic">
                  "{t.review}"
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--hair)] space-y-0.5">
                <p className="text-xs font-bold text-[var(--ink)]">{t.name}</p>
                <p className="text-[10px] text-[var(--muted)] font-medium">{t.role}</p>
                <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">{t.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </section>
  );
};
