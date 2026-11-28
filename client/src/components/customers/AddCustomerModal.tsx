import React, { useState } from 'react';
import { User, HeartPulse, ShieldAlert, Sparkles } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/index.js';
import { api } from '../../services/api.js';

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  isOpen,
  onClose,
  onSaved
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [street, setStreet] = useState('');
  const [city] = useState('Mumbai');
  const [state] = useState('Maharashtra');
  const [pincode, setPincode] = useState('400053');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [allergies, setAllergies] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    try {
      setSaving(true);
      await api.createCustomer({
        name,
        phone,
        email,
        address: { street, city, state, pincode },
        medicalConditions: medicalConditions ? medicalConditions.split(',').map(s => s.trim()) : [],
        allergies: allergies ? allergies.split(',').map(s => s.trim()) : []
      });
      onSaved();
      onClose();
      setName('');
      setPhone('');
      setEmail('');
      setStreet('');
      setMedicalConditions('');
      setAllergies('');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Customer Account"
      subtitle="Enroll customer in loyalty rewards & chronic care program"
      icon={<User className="w-5 h-5" />}
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
          {/* Customer Name */}
          <div className="modal-stagger">
            <label htmlFor="field-addcustomermodal-70" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Customer Full Name *
            </label>
            <div className="relative flex items-center">
              <input id="field-addcustomermodal-70"
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Diya Sharma"
                className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] shadow-2xs transition-all"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="modal-stagger">
            <label htmlFor="field-addcustomermodal-87" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Phone Number *
            </label>
            <div className="relative flex items-center">
              <input id="field-addcustomermodal-87"
                type="text"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 98200 00000"
                className="w-full h-11 px-4 text-sm font-mono bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] shadow-2xs transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div className="modal-stagger">
            <label htmlFor="field-addcustomermodal-104" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Email Address
            </label>
            <input id="field-addcustomermodal-104"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="diya.sharma@gmail.com"
              className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] shadow-2xs transition-all"
            />
          </div>

          {/* Pincode */}
          <div className="modal-stagger">
            <label htmlFor="field-addcustomermodal-118" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Area Pincode
            </label>
            <input id="field-addcustomermodal-118"
              type="text"
              value={pincode}
              onChange={e => setPincode(e.target.value)}
              placeholder="400053"
              className="w-full h-11 px-4 text-sm font-mono bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] shadow-2xs transition-all"
            />
          </div>

          {/* Delivery Address */}
          <div className="modal-stagger sm:col-span-2">
            <label htmlFor="field-addcustomermodal-132" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Delivery Address & Apartment
            </label>
            <input id="field-addcustomermodal-132"
              type="text"
              value={street}
              onChange={e => setStreet(e.target.value)}
              placeholder="Flat 304, Green Heights, Link Road..."
              className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] shadow-2xs transition-all"
            />
          </div>

          {/* Chronic Conditions */}
          <div className="modal-stagger">
            <label className="block text-xs font-bold mb-2 text-[var(--ink)] flex items-center gap-1.5 tracking-wide">
              <HeartPulse className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Chronic Conditions <span className="font-normal text-[var(--muted)]">(comma separated)</span></span>
            </label>
            <input
              type="text"
              value={medicalConditions}
              onChange={e => setMedicalConditions(e.target.value)}
              placeholder="Hypertension, Diabetes"
              className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] shadow-2xs transition-all"
            />
          </div>

          {/* Known Allergies */}
          <div className="modal-stagger">
            <label className="block text-xs font-bold mb-2 text-[var(--ink)] flex items-center gap-1.5 tracking-wide">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Drug Allergies <span className="font-normal text-[var(--muted)]">(comma separated)</span></span>
            </label>
            <input
              type="text"
              value={allergies}
              onChange={e => setAllergies(e.target.value)}
              placeholder="Penicillin, Sulfa"
              className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] shadow-2xs transition-all"
            />
          </div>
        </div>

        {/* Modal Action Bar */}
        <div className="pt-6 mt-6 border-t border-[var(--edge)] flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            type="button"
            size="md"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            variant="brand"
            type="submit"
            size="md"
            loading={saving}
            icon={<Sparkles className="w-4 h-4 text-amber-300" />}
          >
            Register Customer (+100 Pts)
          </Button>
        </div>
      </form>
    </Modal>
  );
};
