import React, { useState } from 'react';
import {
  HelpCircle,
  MessageCircle,
  Phone,
  Sparkles
} from 'lucide-react';
import { FaqItem } from './types.js';
import { SearchInput } from '../common/SearchInput.js';
import { Accordion, AccordionItemData } from '../common/Accordion.js';
import { PageBanner } from '../common/PageBanner.js';
import { useCmsContent } from './cmsStore.js';

interface PublicFaqProps {
  onNavigateToHome?: () => void;
}

export const PublicFaq: React.FC<PublicFaqProps> = ({ onNavigateToHome }) => {
  const cms = useCmsContent();
  const faqs = cms.faqs;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Orders & Prescriptions', 'Delivery & Shipping', 'Payments & Refunds', 'Storage & Safety'];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const accordionItems: AccordionItemData[] = filteredFaqs.map(faq => ({
    id: faq.id,
    title: (
      <div className="space-y-0.5">
        <span className="text-[10px] font-bold text-[#86600A] dark:text-[#F4C24A] uppercase tracking-wider block">
          {faq.category}
        </span>
        <span className="text-xs sm:text-sm font-bold text-[var(--ink)] block">
          {faq.question}
        </span>
      </div>
    ),
    content: (
      <p className="text-xs text-[var(--muted)] leading-relaxed pt-1">
        {faq.answer}
      </p>
    )
  }));

  return (
    <div className="w-full space-y-10 animate-in fade-in duration-300">
      <PageBanner
        badgeText="Patient & Customer Helpdesk"
        badgeIcon={<HelpCircle className="w-3.5 h-3.5" />}
        title="FREQUENTLY ASKED QUESTIONS"
        breadcrumbLabel="FAQ"
        onNavigateToHome={onNavigateToHome}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-8">
      {/* Search Bar */}
      <div className="text-center space-y-3">
        <p className="text-xs sm:text-sm text-[var(--muted)] max-w-lg mx-auto">
          Clear, clinical answers about prescription validation, 2-hour cold-chain delivery, payment options, and returns.
        </p>

        {/* Search - Common Module: SearchInput */}
        <div className="max-w-md mx-auto pt-2">
          <SearchInput
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            placeholder="Search FAQs (e.g., insulin, prescription, refund)..."
            size="md"
            containerClassName="w-full"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs scale-102 font-extrabold'
                : 'bg-[var(--card)] text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--edge)] hover:border-[#F4C24A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ Common Module: Accordion */}
      {accordionItems.length === 0 ? (
        <div className="p-12 text-center rounded-[24px] bg-[var(--card)] border border-[var(--edge)] space-y-2">
          <p className="text-sm font-bold text-[var(--ink)]">No questions found matching "{searchQuery}"</p>
          <p className="text-xs text-[var(--muted)]">Try searching for keywords like "insulin", "prescription", or "delivery".</p>
        </div>
      ) : (
        <Accordion
          items={accordionItems}
          variant="card"
          allowMultiple={false}
          defaultExpanded={accordionItems[0]?.id}
        />
      )}

      {/* Still Have Questions Box */}
      <div className="p-6 sm:p-8 rounded-[24px] bg-[#F4C24A]/10 border border-[#F4C24A]/25 text-center space-y-4">
        <h3 className="text-base font-bold text-[var(--ink)]">Still have clinical or order questions?</h3>
        <p className="text-xs text-[var(--muted)] max-w-md mx-auto">
          Our licensed on-duty pharmacists are available 7 days a week from 8:00 AM to 11:00 PM for live consultation.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://wa.me/919820011111?text=Hello%20Mediseba%20Pharmacy,%20I%20have%20a%20question%20about..."
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-[#25D366] text-white font-bold text-xs flex items-center gap-2 shadow-xs hover:brightness-105 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
          <a
            href="tel:+919820011111"
            className="px-5 py-2.5 rounded-xl bg-[var(--card)] border border-[var(--edge)] hover:border-[#F4C24A] text-xs font-bold text-[var(--ink)] flex items-center gap-2 shadow-xs transition-colors"
          >
            <Phone className="w-4 h-4 text-[#F4C24A]" />
            <span>Call Pharmacist Desk</span>
          </a>
        </div>
      </div>
      </div>
    </div>
  );
};
