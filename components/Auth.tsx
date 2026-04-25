"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Swal from "sweetalert2";
import { Loader2, Mail, Fingerprint, ArrowLeft, X } from "lucide-react";

interface AuthProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Auth({ isOpen, onClose }: AuthProps) {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [step, setStep] = useState(1); // 1: Email, 2: OTP
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  // কমন সোয়াল (Swal) কনফিগারেশন
  const toast = (title: string, text: string, icon: "success" | "error") => {
    Swal.fire({
      title,
      text,
      icon,
      confirmButtonColor: "#2563eb",
      customClass: { popup: "rounded-[24px]" },
    });
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ email });

    if (error) {
      toast("Error!", error.message, "error");
    } else {
      setStep(2);
    }
    setLoading(false);
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    });

    if (error) {
      toast("Invalid Code", "The code is incorrect or expired.", "error");
    } else {
      setStep(1);
      onClose();
      Swal.fire({
        title: "Authenticated!",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        customClass: { popup: "rounded-[24px]" },
      });
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 min-h-screen">
      {/* Background Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-10 bg-white max-w-sm w-full rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-10">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
              {step === 1 ? <Mail size={32} /> : <Fingerprint size={32} />}
            </div>
            <h2 className="text-3xl font-serif font-bold tracking-tight text-gray-900">
              {step === 1 ? "Access Portal" : "Verification"}
            </h2>
            <p className="text-blue-600 text-[10px] mt-2 uppercase tracking-[0.2em] font-black">
              {step === 1 ? "CoreIndex Secure Login" : "Enter 6-Digit OTP"}
            </p>
          </div>

          {step === 1 ? (
            /* Step 1: Email Form */
            <form onSubmit={handleSendOTP} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-gray-400 uppercase ml-1 tracking-wider">
                  Academic Email
                </label>
                <input
                  type="email"
                  placeholder="name@university.edu"
                  className="w-full h-14 px-6 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600/20 transition-all outline-none font-medium"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button
                disabled={loading}
                className="w-full h-14 bg-blue-600 text-white rounded-2xl font-bold uppercase tracking-widest text-[11px] hover:bg-blue-700 active:scale-[0.98] transition-all shadow-xl shadow-blue-100 flex items-center justify-center"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  "Request Secure Code"
                )}
              </button>
            </form>
          ) : (
            /* Step 2: OTP Form */
            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-4 font-medium">
                  Verification code sent to{" "}
                  <span className="text-gray-900">{email}</span>
                </p>
                <input
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  className="w-full h-20 bg-gray-50 border-none rounded-3xl focus:ring-2 focus:ring-blue-600/20 transition-all outline-none text-center text-4xl font-mono tracking-[0.3em] font-bold text-blue-600"
                  onChange={(e) => setToken(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="space-y-3">
                <button
                  disabled={loading}
                  className="w-full h-14 bg-gray-900 text-white rounded-2xl font-bold uppercase tracking-widest text-[11px] hover:bg-black active:scale-[0.98] transition-all flex items-center justify-center shadow-xl shadow-gray-200"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    "Verify & Sign In"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full py-2 text-gray-400 text-[10px] uppercase font-black tracking-widest flex items-center justify-center gap-2 hover:text-blue-600 transition-colors"
                >
                  <ArrowLeft size={14} /> Use different email
                </button>
              </div>
            </form>
          )}

          {/* Footer Decoration */}
          <div className="mt-10 flex justify-center opacity-20">
            <div className="h-1 w-12 bg-gray-300 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
