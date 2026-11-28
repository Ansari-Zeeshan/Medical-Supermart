import React, { useState, useEffect } from "react";
import {
  Phone,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { Modal } from "../common/Modal.js";

interface PhoneVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhone: string;
  onVerified: (newPhone: string) => void;
}

export const PhoneVerifyModal: React.FC<PhoneVerifyModalProps> = ({
  isOpen,
  onClose,
  currentPhone,
  onVerified,
}) => {
  const [step, setStep] = useState<"enter_phone" | "verify_otp">("enter_phone");
  const [newDigits, setNewDigits] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setStep("enter_phone");
      setNewDigits("");
      setOtpInput("");
      setGeneratedOtp("");
      setError("");
      setResendTimer(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const sendOtp = () => {
    const clean = newDigits.replace(/\D/g, "");

    if (clean.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    // Generate a cryptographically secure 6-digit OTP
    const max = 0x100000000; // 2^32
    const range = 900000;
    const limit = Math.floor(max / range) * range;
    const randomValues = new Uint32Array(1);

    do {
      window.crypto.getRandomValues(randomValues);
    } while (randomValues[0] >= limit);

    const code = (100000 + (randomValues[0] % range)).toString();

    setGeneratedOtp(code);
    setOtpInput("");
    setError("");
    setStep("verify_otp");
    setResendTimer(30);
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendOtp();
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = otpInput.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }
    if (cleanOtp !== generatedOtp) {
      setError("Invalid 6-digit OTP. Please check the code and try again.");
      return;
    }
    const clean = newDigits.replace(/\D/g, "");
    const formatted = `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
    onVerified(formatted);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Registered Mobile Number"
      subtitle="6-digit OTP verification is required before updating your account mobile number"
      icon={<Phone className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] text-xs flex items-center justify-between">
          <span className="text-[var(--muted)]">Current Number:</span>
          <span className="font-mono font-bold text-[var(--ink)]">
            {currentPhone}
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            {error}
          </div>
        )}

        {step === "enter_phone" ? (
          <form onSubmit={handleSendSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="field-phoneverifymodal-124" className="text-xs font-bold text-[var(--ink)] block">
                Enter New 10-Digit Mobile Number
              </label>
              <div className="flex items-center gap-2">
                <span className="px-3 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono font-bold text-[var(--muted)]">
                  +91
                </span>
                <input id="field-phoneverifymodal-124"
                  type="tel"
                  maxLength={10}
                  value={newDigits}
                  onChange={(e) => {
                    setNewDigits(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    );
                    setError("");
                  }}
                  placeholder="98XXXXXXXX"
                  className="flex-1 px-3.5 py-2.5 text-sm font-mono rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[var(--edge)] text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Send 6-Digit OTP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>6-Digit OTP Delivered to +91 {newDigits}</span>
              </p>
              <p className="text-[11px] text-[var(--muted)]">
                SMS Verification Code (Demo):{" "}
                <strong className="font-mono text-[var(--ink)] bg-[#F4C24A]/25 px-1.5 py-0.5 rounded">
                  {generatedOtp}
                </strong>
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                  <span>Enter 6-Digit OTP</span>
                </label>
                <button
                  type="button"
                  onClick={() => setStep("enter_phone")}
                  className="text-[11px] font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline cursor-pointer"
                >
                  Change Number
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpInput}
                onChange={(e) => {
                  setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                placeholder="• • • • • •"
                className="w-full px-4 py-3 text-center text-lg tracking-[0.45em] font-mono font-extrabold rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={resendTimer > 0}
                onClick={sendOtp}
                className="text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-50 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                </span>
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify &amp; Update Number</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
