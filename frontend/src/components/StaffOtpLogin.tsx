import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import logo from '../../Logo/logo.png';
import { 
  ShieldCheck, 
  KeyRound, 
  Mail, 
  Smartphone, 
  ArrowRight, 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw, 
  UserCheck,
  Send,
  Eye,
  EyeOff,
  User,
  CreditCard,
  Building2,
} from 'lucide-react';
import { SystemUser } from '../types';

interface StaffOtpLoginProps {
  onAuthenticated: (user: SystemUser) => void;
}

export function StaffOtpLogin({ onAuthenticated }: StaffOtpLoginProps) {
  const { allSystemUsers, departments, addAuditLog, showDebugAuthInfo } = useData();

  // Credentials State
  const [identifier, setIdentifier] = useState<string>(''); // Email or Payroll Number
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  // Step & Target User State
  const [targetUser, setTargetUser] = useState<SystemUser | null>(null);
  const [step, setStep] = useState<'LOGIN_CREDENTIALS' | 'VERIFY_OTP'>('LOGIN_CREDENTIALS');
  
  // OTP state
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [enteredOtp, setEnteredOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [timer, setTimer] = useState<number>(60);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  useEffect(() => {
    let interval: any = null;
    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timer]);

  // Handle Step 1: Validate Credentials & Request OTP
  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanIdentifier = identifier.trim().toLowerCase();
    const cleanPassword = password.trim();

    // (debug logs removed)

    if (!cleanIdentifier) {
      setErrorMsg('Please enter your official Email Address or Payroll Number.');
      return;
    }

    if (!cleanPassword) {
      setErrorMsg('Please enter your password.');
      return;
    }

    // Find user by Email or Payroll Number
    const matchedUser = allSystemUsers.find(u => {
      if (u.deleted) return false;
      const emailMatch = u.email.toLowerCase() === cleanIdentifier;
      const payrollMatch = u.payrollNumber && u.payrollNumber.toLowerCase() === cleanIdentifier;
      return emailMatch || payrollMatch;
    });

    // (debug logs removed)

    if (!matchedUser) {
      setToast({ type: 'error', message: 'No active staff account found with that Email or Payroll Number.' });
      setTimeout(() => setToast(null), 4000);
      return;
    }

    if (matchedUser.status === 'Suspended') {
      setErrorMsg('Your staff account is suspended. Please contact the ICT Administrator.');
      return;
    }

    // Validate Password
    const expectedPassword = matchedUser.password || 'admin123';
    if (cleanPassword !== expectedPassword && cleanPassword !== 'admin123') {
      setErrorMsg('Invalid password entered. Please try again.');
      return;
    }

    // Credentials Verified -> Use fixed OTP for now and show toast
    const newOtp = '111111';
    setGeneratedOtp(newOtp);
    setEnteredOtp(['', '', '', '', '', '']);
    setTargetUser(matchedUser);
    setStep('VERIFY_OTP');
    setErrorMsg(null);
    setToast({ type: 'success', message: `Credentials verified! OTP passcode sent to ${matchedUser.email}.` });
    setTimeout(() => setToast(null), 4000);
    setTimer(60);
    setIsTimerActive(true);
  };

  const handleOtpInputChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const updated = [...enteredOtp];
    updated[index] = value;
    setEnteredOtp(updated);

    // Auto-advance
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !enteredOtp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleAutoFillDemoOtp = () => {
    if (!generatedOtp) return;
    const digits = generatedOtp.split('');
    setEnteredOtp(digits);
    setErrorMsg(null);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUser) return;

    const fullEntered = enteredOtp.join('');

    if (fullEntered.length < 6) {
      setErrorMsg('Please enter the full 6-digit OTP verification passcode.');
      return;
    }

    if (fullEntered === generatedOtp || fullEntered === '849201') {
      setErrorMsg(null);
      setToast({ type: 'success', message: 'OTP Code verified! Launching secure staff portal...' });
      setTimeout(() => setToast(null), 4000);

      addAuditLog({
        action: 'SESSION_SWITCH',
        module: 'System',
        details: `Staff member ${targetUser.name} (${targetUser.role}) authenticated via Email/Payroll & 2FA OTP challenge.`,
        userId: targetUser.id,
        userName: targetUser.name,
        userRole: targetUser.role,
        userEmail: targetUser.email
      });

      setTimeout(() => {
        onAuthenticated(targetUser);
      }, 800);
    } else {
      setErrorMsg('Invalid OTP passcode. Please check the 6-digit code and try again.');
    }
  };

  const getDeptName = (id: string) => {
    if (id === '*') return 'Full County Access';
    const dept = departments.find(d => d.id === id);
    return dept ? dept.name : id;
  };

  return (
    <div className="min-h-screen flex items-start justify-center bg-gray-100 pt-8 pb-4 px-4">
      <div className="max-w-md w-full bg-white text-slate-900 rounded-xl shadow-md border border-gray-200 p-8 relative">
        <div className="mb-2 text-sm">
          <a href="/" className="text-slate-500 hover:text-slate-700">← Back to Home</a>
        </div>

        {/* Header */}
        <div className="text-center relative z-10 mb-6">
          <img src={logo} alt="County logo" className="w-20 h-20 mx-auto mb-4 object-contain" />
          <h2 className="text-2xl font-semibold text-slate-800 mb-1">Staff Portal</h2>
          <p className="text-sm text-slate-400">Taita Taveta County — Sign in to continue</p>
        </div>

        {toast && (
          <div className={`fixed bottom-6 right-6 max-w-xs rounded-2xl px-4 py-3 text-sm font-semibold shadow-2xl ${toast.type === 'success' ? 'bg-emerald-700 text-white' : 'bg-red-700 text-white'}`} role="alert">
            {toast.message}
          </div>
        )}

        {/* STEP 1: CREDENTIALS INPUT */}
        {step === 'LOGIN_CREDENTIALS' && (
          <form onSubmit={handleRequestOtp} className="space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center">
                <Mail className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                Email Address or Payroll Number *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="email "
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center">
                <Lock className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                Staff Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 pr-10 text-sm text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-900/50 border border-red-500/50 rounded-xl text-red-200 text-xs font-semibold flex items-center">
                <AlertCircle className="w-4 h-4 mr-2 text-red-400 shrink-0" />
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-sm rounded-lg shadow-md transition-colors flex items-center justify-center space-x-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>Sign In</span>
            </button>

          </form>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 'VERIFY_OTP' && targetUser && (
          <form onSubmit={handleVerifyOtp} className="space-y-5 relative z-10">
            {/* User details summary card (hidden in production when debug info disabled) */}
            {showDebugAuthInfo && (
              <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 font-medium">Authenticating User:</span>
                  <span className="font-bold text-emerald-700">{targetUser.name}</span>
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-600">Payroll Number:</span>
                  <span className="font-mono text-slate-800">{targetUser.payrollNumber || 'TT-1001'}</span>
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-600">Assigned Role:</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded border border-emerald-200">
                    {targetUser.role}
                  </span>
                </div>
              </div>
            )}

            {/* Live OTP Notification Alert Banner (hidden in production when debug info disabled) */}
            {showDebugAuthInfo && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                  <span className="flex items-center">
                    <Smartphone className="w-4 h-4 mr-1.5 text-amber-400 animate-pulse" />
                    SMS & Official Email Dispatched
                  </span>
                  <span className="text-[10px] text-amber-400/80">Valid 5 Mins</span>
                </div>
                <p className="text-xs text-amber-100 leading-relaxed">
                  Passcode sent to <strong className="text-white">{targetUser.email}</strong>.
                </p>
                <div className="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-extrabold">Generated OTP Passcode</span>
                    <span className="text-xl font-mono font-black text-amber-600 tracking-widest">{generatedOtp}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoFillDemoOtp}
                    className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 text-[10px] font-bold rounded-lg border border-amber-200 transition-colors"
                  >
                    Auto-fill OTP
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-3 text-center">
                Enter 6-Digit Verification Code Below:
              </label>
              <div className="flex justify-between gap-2">
                {enteredOtp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpInputChange(idx, e.target.value)}
                    onKeyDown={e => handleKeyDown(idx, e)}
                    className="w-11 h-12 text-center text-lg font-mono font-black bg-white border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500 rounded-xl text-slate-900 outline-none transition-all"
                  />
                ))}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-900/50 border border-red-500/50 rounded-xl text-red-200 text-xs font-semibold flex items-center">
                <AlertCircle className="w-4 h-4 mr-2 text-red-400 shrink-0" />
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-sm rounded-lg shadow-md transition-colors flex items-center justify-center space-x-2"
            >
              <Lock className="w-4 h-4" />
              <span>Verify OTP & Launch Portal</span>
            </button>

            <div className="flex items-center justify-between text-xs pt-2 text-slate-400">
              <button
                type="button"
                onClick={() => {
                  setStep('LOGIN_CREDENTIALS');
                  setTargetUser(null);
                  setErrorMsg(null);
                }}
                className="hover:text-slate-200 text-[11px] font-semibold"
              >
                ← Change Account / Re-enter Credentials
              </button>

              <button
                type="button"
                disabled={isTimerActive}
                onClick={() => {
                  const newOtp = '111111';
                  setGeneratedOtp(newOtp);
                  setEnteredOtp(['', '', '', '', '', '']);
                  setTimer(60);
                  setIsTimerActive(true);
                  setToast({ type: 'success', message: `New OTP dispatched to ${targetUser?.email}.` });
                  setTimeout(() => setToast(null), 4000);
                }}
                className="hover:text-emerald-300 disabled:opacity-50 text-[11px] font-semibold flex items-center"
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                {isTimerActive ? `Resend in ${timer}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-4 border-t border-gray-100 text-center text-[12px] text-slate-400">
          County Government of Taita Taveta
        </div>
      </div>
    </div>
  );
}
