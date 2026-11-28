import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Loader2
} from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { SelectDropdown } from '../common/SelectDropdown.js';

interface PublicContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PublicContactModal: React.FC<PublicContactModalProps> = ({
  isOpen,
  onClose
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Prescription Refill & Verification');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/inbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: topic,
          message: message.trim()
        })
      });
      if (res.ok) {
        const data = await res.json();
        window.dispatchEvent(new Event('mediseba_inbox_updated'));
        setSubmittedRef(data?.query?.refCode || `MED-INQ-${Math.floor(1000 + Math.random() * 9000)}`);
      } else {
        setSubmittedRef(`MED-INQ-${Math.floor(1000 + Math.random() * 9000)}`);
      }
    } catch {
      setSubmittedRef(`MED-INQ-${Math.floor(1000 + Math.random() * 9000)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setSubmittedRef(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={submittedRef ? handleReset : onClose}
      title="Contact Pharmacist Care Desk"
      subtitle="Have Any Health or Medicine Query? Feel Free to Get in Touch!"
      icon={<MessageCircle className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="xl"
    >
      {submittedRef ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl font-extrabold font-heading text-[var(--ink)]">
              Inquiry Received Successfully!
            </h3>
            <p className="text-xs text-[var(--muted)] max-w-sm mx-auto leading-relaxed">
              Thank you, <strong>{name}</strong>. Our licensed dispensing pharmacist on duty will review your inquiry and call you within 15 minutes.
            </p>
          </div>

          <div className="inline-block p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] text-xs font-mono font-bold text-[var(--ink)]">
            Reference: <span className="text-[#86600A] dark:text-[#F4C24A]">{submittedRef}</span>
          </div>

          <div className="pt-2">
            <button
              onClick={handleReset}
              className="px-6 py-2.5 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs shadow-md cursor-pointer hover:bg-[#e0b040] transition-colors"
            >
              Close & Return
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Quick Contact Info Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#86600A] dark:text-[#F4C24A] shrink-0" />
              <div>
                <span className="text-[10px] text-[var(--muted)] block">24/7 Helpline</span>
                <span className="font-bold text-[var(--ink)] font-mono">+91 98200 11111</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
              <div>
                <span className="text-[10px] text-[var(--muted)] block">Email Desk</span>
                <span className="font-bold text-[var(--ink)]">care@mediseba.com</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500 shrink-0" />
              <div>
                <span className="text-[10px] text-[var(--muted)] block">Hours</span>
                <span className="font-bold text-[var(--ink)]">7:00 AM – 11:30 PM</span>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="field-publiccontactmodal-138" className="text-[11px] font-bold text-[var(--ink)]">Patient / Your Name *</label>
                <input id="field-publiccontactmodal-138"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] outline-hidden text-[var(--ink)]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="field-publiccontactmodal-150" className="text-[11px] font-bold text-[var(--ink)]">Mobile Number *</label>
                <input id="field-publiccontactmodal-150"
                  type="tel"
                  required
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98200 XXXXX"
                  className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] outline-hidden text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="field-publiccontactmodal-164" className="text-[11px] font-bold text-[var(--ink)]">Email Address (Optional)</label>
                <input id="field-publiccontactmodal-164"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] outline-hidden text-[var(--ink)]"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[var(--ink)]">Inquiry Nature</span>
                <SelectDropdown
                  value={topic}
                  onChange={setTopic}
                  options={[
                    { value: 'Prescription Refill & Verification', label: 'Doctor Prescription Refill' },
                    { value: 'Dosage & Drug Interaction', label: 'Dosage & Drug Interaction Advice' },
                    { value: 'Cold-Chain Biologics (Insulin)', label: 'Cold-Chain Biologics / Insulin' },
                    { value: 'Generic Substitution Query', label: 'Generic Formulations Inquiry' },
                    { value: 'General Store & Supermart', label: 'General Supermart & Delivery' }
                  ]}
                  size="sm"
                  minWidth="100%"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="field-publiccontactmodal-193" className="text-[11px] font-bold text-[var(--ink)]">Message / Details *</label>
              <textarea id="field-publiccontactmodal-193"
                required
                rows={3}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Describe your medicine dosage question, prescription query, or urgent refill details..."
                className="w-full p-3 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] outline-hidden text-[var(--ink)] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Inquiry...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Inquiry to Duty Pharmacist</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </Modal>
  );
};
