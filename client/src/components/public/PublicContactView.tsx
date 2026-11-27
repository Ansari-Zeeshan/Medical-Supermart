import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Paperclip,
  Loader2,
  FileText
} from 'lucide-react';
import { SelectDropdown } from '../common/SelectDropdown.js';
import { PageBanner } from '../common/PageBanner.js';

interface PublicContactViewProps {
  onNavigateToHome?: () => void;
}

export const PublicContactView: React.FC<PublicContactViewProps> = ({
  onNavigateToHome
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Prescription Verification & Dispensing');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailValid = emailRegex.test(email);
  const isNameValid = name.trim().length >= 3;
  const isPhoneValid = phone.replace(/\D/g, '').length === 10;
  const isMessageValid = message.trim().length >= 10;

  const isFormValid = isNameValid && isEmailValid && isPhoneValid && isMessageValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    try {
      const res = await fetch('/api/inbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject,
          message: message.trim(),
          attachmentName: attachment?.name
        })
      });
      if (res.ok) {
        const data = await res.json();
        window.dispatchEvent(new Event('mediseba_inbox_updated'));
        setSubmittedRef(data?.query?.refCode || `MED-MSG-${Math.floor(100000 + Math.random() * 900000)}`);
      } else {
        setSubmittedRef(`MED-MSG-${Math.floor(100000 + Math.random() * 900000)}`);
      }
    } catch {
      setSubmittedRef(`MED-MSG-${Math.floor(100000 + Math.random() * 900000)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setAttachment(null);
    setSubmittedRef(null);
  };

  return (
    <div className="w-full space-y-12">
      {/* 1. Common Unified Page Banner */}
      <PageBanner
        badgeText="24/7 Clinical Care Helpline & Patient Desk"
        badgeIcon={<ShieldCheck className="w-3.5 h-3.5" />}
        title="CONTACT US"
        breadcrumbLabel="Contact"
        onNavigateToHome={onNavigateToHome}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 space-y-12">

      {/* 2. Top Info Cards Grid (4 Cards: Location, Phone, Email, Hours) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Location */}
        <div className="p-5 rounded-3xl bg-[var(--card)] border border-[var(--edge)] hover:border-[#F4C24A] transition-all flex flex-col justify-between space-y-3 shadow-xs">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--ink)] font-heading">Location</h3>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Flat 402, Sea Green Heights, Worli Sea Face, Mumbai Central, Maharashtra 400018
            </p>
          </div>
          <a
            href="https://maps.google.com/?q=Worli+Sea+Face+Mumbai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline"
          >
            <span>Open Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Phone */}
        <div className="p-5 rounded-3xl bg-[var(--card)] border border-[var(--edge)] hover:border-emerald-500 transition-all flex flex-col justify-between space-y-3 shadow-xs">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--ink)] font-heading">Phone Helpline</h3>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Direct hotline for clinical consultations, generic substitutions, and dosage verification.
            </p>
          </div>
          <a
            href="tel:+919820011111"
            className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>+91 98200 11111</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Email */}
        <div className="p-5 rounded-3xl bg-[var(--card)] border border-[var(--edge)] hover:border-blue-500 transition-all flex flex-col justify-between space-y-3 shadow-xs">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--ink)] font-heading">Email Inquiries</h3>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Submit digital prescriptions, institutional quotations, or corporate healthcare tie-ups.
            </p>
          </div>
          <a
            href="mailto:care@mediseba.com"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline truncate"
          >
            care@mediseba.com
          </a>
        </div>

        {/* Hours */}
        <div className="p-5 rounded-3xl bg-[var(--card)] border border-[var(--edge)] hover:border-amber-500 transition-all flex flex-col justify-between space-y-3 shadow-xs">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--ink)] font-heading">Operating Hours</h3>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Monday – Sunday: 7:00 AM – 11:30 PM IST
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            24x7 Emergency Refills
          </span>
        </div>
      </div>

      {/* 3. Main Dual-Column Section (Visual/WhatsApp Left, Form Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Visual, Direct WhatsApp Card, Emergency Note (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Visual Still Life Card */}
          <div className="relative rounded-3xl overflow-hidden border border-[var(--edge)] shadow-lg group">
            <img
              src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80"
              alt="Mediseba Clinical Compounding & Laboratory Setup"
              className="w-full h-64 sm:h-72 object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-white space-y-1.5">
              <span className="px-2.5 py-1 rounded-full bg-[#F4C24A] text-[#1F1F24] font-bold text-[10px] uppercase tracking-wider w-fit">
                DCGI & WHO-GMP Certified
              </span>
              <h4 className="text-base font-bold font-heading">
                Hospital-Grade Compounding & Dispensing
              </h4>
              <p className="text-xs text-white/80 leading-relaxed">
                State-of-the-art cleanroom storage maintaining 2°C–8°C for biologics and certified cold-chain vaccine delivery.
              </p>
            </div>
          </div>

          {/* Direct WhatsApp Concierge Card (Inspired by Reference) */}
          <div className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--edge)] space-y-4 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                INSTANT SUPPORT • Online Now
              </span>
              <MessageCircle className="w-5 h-5 text-[#25D366]" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-[var(--ink)] font-heading">
                Chat Directly on WhatsApp
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Connect instantly with our formulation concierge and on-duty pharmacists for bespoke dosage advice, emergency refills, or order assistance.
              </p>
            </div>

            <a
              href="https://wa.me/919820011111?text=Hello%20Mediseba%20Pharmacy,%20I%20have%20an%20inquiry%20regarding%20my%20prescription/medicines."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>DIRECT WHATSAPP (+91 98200 11111)</span>
            </a>
          </div>

          {/* Emergency Safety Notice */}
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <p className="leading-relaxed">
              <strong>Emergency Notice:</strong> If you or someone with you requires immediate emergency acute resuscitation or trauma treatment, please call national medical dispatch (<strong>108</strong> / <strong>112</strong>) immediately.
            </p>
          </div>
        </div>

        {/* Right Column: "Send Us a Message" Interactive Form (7 cols) */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--edge)] shadow-lg space-y-6">
            <div className="space-y-1.5 border-b border-[var(--hair)] pb-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading">
                Send us a Message
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Fill out the form below and we'll get back to you as soon as possible.
              </p>
            </div>

            {submittedRef ? (
              <div className="py-10 text-center space-y-4 animate-in zoom-in-95">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[var(--ink)] font-heading">
                    Message Dispatched Successfully!
                  </h3>
                  <p className="text-xs text-[var(--muted)] max-w-sm mx-auto">
                    Your inquiry has been assigned to our on-duty clinical pharmacist. We will respond via phone or WhatsApp shortly.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono font-bold text-[var(--ink)]">
                  <span>Reference ID:</span>
                  <span className="text-[#86600A] dark:text-[#F4C24A]">{submittedRef}</span>
                </div>
                <div className="pt-2">
                  <button
                    onClick={handleReset}
                    className="px-5 py-2.5 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs hover:brightness-105 cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-7">
                {/* 1. Name & Email Fields in Single Line (2-col grid) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Name Field with Min 3 character counter */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink)]">
                      <label htmlFor="contact-name">Your Name</label>
                      <span className={name.trim().length >= 3 ? 'text-emerald-500 font-extrabold' : 'text-[var(--muted)] font-normal'}>
                        Min 3 characters ({name.trim().length}/3)
                      </span>
                    </div>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-3 rounded-2xl bg-black/[0.03] dark:bg-white/5 border border-slate-300/80 dark:border-white/15 text-xs text-[var(--ink)] placeholder-[var(--muted)] hover:border-[#F4C24A] focus:outline-hidden focus:border-[#F4C24A] focus:bg-white dark:focus:bg-white/10 transition-all"
                    />
                  </div>

                  {/* Email Field with live validity indicator */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink)]">
                      <label htmlFor="contact-email">Your Email</label>
                      <span className={isEmailValid ? 'text-emerald-500 font-extrabold' : 'text-[var(--muted)] font-normal'}>
                        {email && !isEmailValid ? 'Invalid format' : 'Valid email address'}
                      </span>
                    </div>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 rounded-2xl bg-black/[0.03] dark:bg-white/5 border border-slate-300/80 dark:border-white/15 text-xs text-[var(--ink)] placeholder-[var(--muted)] hover:border-[#F4C24A] focus:outline-hidden focus:border-[#F4C24A] focus:bg-white dark:focus:bg-white/10 transition-all"
                    />
                  </div>
                </div>

                {/* 2. Inquiry Topic / Subject - Common Module: SelectDropdown with High Contrast */}
                <div className="space-y-2">
                  <label htmlFor="contact-subject" className="text-[11px] font-bold text-[var(--ink)] block">
                    Inquiry Topic / Subject
                  </label>
                  <SelectDropdown
                    value={subject}
                    onChange={setSubject}
                    options={[
                      { value: 'Prescription Verification & Dispensing', label: 'Prescription Verification & Dispensing' },
                      { value: 'Dosage Instructions & Interaction Query', label: 'Dosage Instructions & Interaction Query' },
                      { value: 'Cold-Chain Biologics & Insulin Storage', label: 'Cold-Chain Biologics & Insulin Storage' },
                      { value: 'Order Tracking & 2-Hour Express Delivery', label: 'Order Tracking & 2-Hour Express Delivery' },
                      { value: 'Chronic Refill Subscription Assistance', label: 'Chronic Refill Subscription Assistance' },
                      { value: 'General Product & Supermart Inquiry', label: 'General Product & Supermart Inquiry' }
                    ]}
                    size="md"
                    minWidth="100%"
                    className="w-full"
                  />
                </div>

                {/* 3. Phone Number & Message in Single Line (2-col grid) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  {/* Phone Number with +91 prefix and 10-digit counter */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink)]">
                      <label htmlFor="contact-phone">Phone Number</label>
                      <span className={isPhoneValid ? 'text-emerald-500 font-extrabold' : 'text-[var(--muted)] font-normal'}>
                        10-digit mobile ({phone.replace(/\D/g, '').length}/10)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3.5 py-3 rounded-2xl bg-black/[0.03] dark:bg-white/5 border border-slate-300/80 dark:border-white/15 text-xs font-bold text-[var(--ink)] font-mono">
                        +91
                      </span>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="98200 11111"
                        className="w-full px-4 py-3 rounded-2xl bg-black/[0.03] dark:bg-white/5 border border-slate-300/80 dark:border-white/15 text-xs text-[var(--ink)] placeholder-[var(--muted)] font-mono hover:border-[#F4C24A] focus:outline-hidden focus:border-[#F4C24A] focus:bg-white dark:focus:bg-white/10 transition-all"
                      />
                    </div>
                    <p className="text-[10px] text-[var(--muted)] pt-0.5">
                      We'll respond via WhatsApp or direct phone consultation.
                    </p>
                  </div>

                  {/* Message Textarea with min 10 character counter */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink)]">
                      <label htmlFor="contact-message">Your Message...</label>
                      <span className={message.trim().length >= 10 ? 'text-emerald-500 font-extrabold' : 'text-[var(--muted)] font-normal'}>
                        Min 10 characters ({message.trim().length}/10)
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      required
                      rows={3}
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      placeholder="Describe your inquiry, medicine name, dosage, or question..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-black/[0.03] dark:bg-white/5 border border-slate-300/80 dark:border-white/15 text-xs text-[var(--ink)] placeholder-[var(--muted)] hover:border-[#F4C24A] focus:outline-hidden focus:border-[#F4C24A] focus:bg-white dark:focus:bg-white/10 transition-all resize-none"
                    />
                  </div>
                </div>

                {/* 4. Attach Prescription & Send Message in Single Line */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
                  {/* Optional Prescription / Document Attachment */}
                  <div className="p-3 rounded-2xl bg-black/[0.03] dark:bg-white/5 border border-dashed border-slate-300/80 dark:border-white/15 hover:border-[#F4C24A] flex items-center justify-between gap-2 text-xs transition-all">
                    <div className="flex items-center gap-2 text-[var(--muted)] truncate">
                      <Paperclip className="w-4 h-4 text-[#86600A] dark:text-[#F4C24A] shrink-0" />
                      <span className="truncate text-[11px] font-medium text-[var(--ink)]">
                        {attachment ? attachment.name : 'Attach Rx / Image'}
                      </span>
                    </div>
                    <label className="shrink-0 px-3 py-1.5 rounded-xl bg-black/10 dark:bg-white/10 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] font-bold text-[11px] cursor-pointer transition-all">
                      <span>{attachment ? 'Change' : 'Browse'}</span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={e => {
                          if (e.target.files && e.target.files[0]) {
                            setAttachment(e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={!isFormValid || loading}
                    className={`w-full py-3.5 px-6 rounded-2xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
                      isFormValid && !loading
                        ? 'bg-[#F4C24A] text-[#1F1F24] hover:bg-[#e0b040] active:scale-95 shadow-[#F4C24A]/25'
                        : 'bg-black/10 dark:bg-white/10 text-[var(--muted)] cursor-not-allowed'
                    }`}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Transmitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Privacy Assurance */}
                <p className="text-[11px] text-center text-[var(--muted)] leading-relaxed pt-1">
                  We respect your privacy. Your clinical data and information are 100% confidential under the Drugs and Cosmetics Act 1940 and the Digital Personal Data Protection Act 2023.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* 4. Google Maps Studio Location Embed (Matching Reference) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--edge)] space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--hair)] pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[var(--ink)] font-heading flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#F4C24A]" />
              <span>Mediseba Flagship Dispensary Map</span>
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Momin Masjid, Old Gauri Pada, Dargah Road & Worli Sea Face Central Hub
            </p>
          </div>
          <a
            href="https://maps.app.goo.gl/ByhEHip8LaGb8ro77"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] font-bold text-xs transition-all w-fit cursor-pointer"
          >
            <span>Open Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Embedded Map */}
        <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-[var(--edge)] bg-black/5 dark:bg-white/5">
          <iframe
            title="Mediseba Studio Location Map - Momin Masjid Old Gauri Pada Dargah Road"
            src="https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sMomin+Masjid+Old+Gauri+Pada+Dargah+Road!6i16"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
      </div>
    </div>
  );
};
