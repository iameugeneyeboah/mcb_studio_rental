
import React, { useState, useMemo, useEffect } from 'react';
import type { Package, AddonState, TimeSlot } from '../types';
import { packages, addons, PAYSTACK_PUBLIC_KEY, HOLD_MINUTES, computeSlots, formatTime, toLocalISO, addMinutes, generateICS, downloadFile, TZ, workingHours } from '../utils/booking';
import { PackageIcon, CalendarIcon, SparklesIcon, ShieldCheckIcon, CreditCardIcon, CheckCircleIcon, ArrowLeftIcon, ArrowRightIcon } from '../components/Icons';

// Type definition for Paystack window object
declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: any) => {
        openIframe: () => void;
      };
    };
  }
}

const useHoldCountdown = (expireAt: number | null) => {
  const [remain, setRemain] = useState(0);
  useEffect(() => {
    if (!expireAt) {
      setRemain(0);
      return;
    }
    const tick = () => setRemain(Math.max(0, Math.floor((expireAt - Date.now()) / 1000)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expireAt]);
  return remain;
};

// --- Child Components for Booking Flow ---

const StepIndicator: React.FC<{ currentStep: number; step: number; title: string; icon: React.ReactNode }> = ({ currentStep, step, title, icon }) => (
  <div className={`flex items-center gap-3 p-4 border-l-4 ${currentStep >= step ? 'border-brand-gold' : 'border-gray-700'}`}>
    <div className={`rounded-full w-8 h-8 flex items-center justify-center ${currentStep >= step ? 'bg-brand-gold text-gray-900' : 'bg-gray-700 text-gray-400'}`}>
      {icon}
    </div>
    <span className={`font-bold ${currentStep >= step ? 'text-white' : 'text-gray-500'}`}>{title}</span>
  </div>
);

const Summary: React.FC<{ slotStart: Date | null; pkg: Package; addonState: AddonState; total: number }> = ({ slotStart, pkg, addonState, total }) => {
  const selectedAddons = Object.entries(addonState).filter(([, qty]) => (qty as number) > 0);
  return (
    <div className="space-y-4 text-sm bg-brand-surface p-6 rounded-lg">
      <div className="flex justify-between font-bold text-lg border-b border-white/10 pb-3">
        <span>Total</span>
        <span>₵{total}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-brand-muted">Package</span>
        <span className="font-medium text-white">{pkg.name}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-brand-muted">Duration</span>
        <span className="text-white">{pkg.duration} min</span>
      </div>
      <div className="border-t border-white/10 pt-4 mt-4 space-y-2">
        <h4 className="font-bold text-white mb-2">Add-ons</h4>
        {selectedAddons.length > 0 ? (
          selectedAddons.map(([id, qty]) => {
            const addon = addons.find(a => a.id === id)!;
            return (
              <div key={id} className="flex justify-between">
                <span className="text-brand-muted">{addon.name} x {qty as number}</span>
                <span className="text-white">₵{addon.price * (qty as number)}</span>
              </div>
            );
          })
        ) : (
          <p className="text-brand-muted text-xs">No add-ons selected.</p>
        )}
      </div>
      <div className="border-t border-white/10 pt-4 mt-4">
        {slotStart ? (
          <>
            <div className="font-bold text-white">{new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: TZ }).format(slotStart)}</div>
            <div className="text-brand-muted">{formatTime(slotStart)} – {formatTime(addMinutes(slotStart, pkg.duration))} ({TZ.replace("Africa/", "")})</div>
          </>
        ) : (
          <div className="text-amber-400 text-xs">Please select a date and time.</div>
        )}
      </div>
    </div>
  );
};


export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [pkgId, setPkgId] = useState(packages[0].id);
  const selectedPkg = useMemo(() => packages.find(p => p.id === pkgId)!, [pkgId]);

  const todayISO = toLocalISO(new Date());
  const [dateStr, setDateStr] =useState(todayISO);
  const [slotStart, setSlotStart] = useState<Date | null>(null);

  const [addonState, setAddonState] = useState<AddonState>({});
  
  const [form, setForm] = useState({ name: '', email: '', phone: '', agree: false });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [holdExpireAt, setHoldExpireAt] = useState<number | null>(null);
  const holdRemaining = useHoldCountdown(holdExpireAt);
  
  const slots = useMemo(() => computeSlots(new Date(dateStr + "T00:00:00"), selectedPkg.duration, workingHours), [dateStr, selectedPkg.duration]);

  const totalAddons = useMemo(() => Object.entries(addonState).reduce((sum, [id, qty]) => {
    const ad = addons.find(a => a.id === id);
    return sum + (ad ? ad.price * ((qty as number) || 0) : 0);
  }, 0), [addonState]);
  const total = selectedPkg.price + totalAddons;

  const handleNextStep = () => {
    if (step === 2 && !slotStart) {
      alert("Please select a date and time.");
      return;
    }
    if (step === 4) {
      const errors: Record<string, string> = {};
      if (!form.name) errors.name = "Name is required.";
      if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) errors.email = "A valid email is required.";
      if (!form.phone) errors.phone = "Phone number is required.";
      if (!form.agree) errors.agree = "You must agree to the policy.";
      setFormErrors(errors);
      if (Object.keys(errors).length > 0) return;
    }
    setStep(s => s + 1);
  };
  
  const handleSlotPick = (s: TimeSlot) => {
    setSlotStart(s.start);
    const exp = Date.now() + HOLD_MINUTES * 60 * 1000;
    setHoldExpireAt(exp);
    setStep(3);
    alert(`Time held! You have ${HOLD_MINUTES} minutes to complete your booking.`);
  };

  useEffect(() => {
    if (holdExpireAt && Date.now() >= holdExpireAt) {
      setHoldExpireAt(null);
      setSlotStart(null);
      alert("Your hold expired. Please pick a time again.");
      setStep(2);
    }
  }, [holdRemaining, holdExpireAt]);

  const payWithPaystack = () => {
    const handler = window.PaystackPop?.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: form.email,
      amount: total * 100,
      currency: "GHS",
      ref: `MCB-${Date.now()}`,
      metadata: { name: form.name, phone: form.phone, package: selectedPkg.name },
      callback: () => {
        const ics = generateICS({
          title: `${selectedPkg.name} @ MCB Studio`,
          start: slotStart!,
          end: addMinutes(slotStart!, selectedPkg.duration),
          description: `Contact: ${form.phone}\nPackage: ${selectedPkg.name}`,
        });
        downloadFile("studio-booking.ics", ics);
        setStep(6);
      },
      onClose: () => alert("Payment window closed. You can try again while your time is held."),
    });
    handler?.openIframe();
  };

  const steps = [
    { number: 1, title: 'Package', icon: <PackageIcon className="w-4 h-4" /> },
    { number: 2, title: 'Date & Time', icon: <CalendarIcon className="w-4 h-4" /> },
    { number: 3, title: 'Add-ons', icon: <SparklesIcon className="w-4 h-4" /> },
    { number: 4, title: 'Details', icon: <ShieldCheckIcon className="w-4 h-4" /> },
    { number: 5, title: 'Payment', icon: <CreditCardIcon className="w-4 h-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Renders content for the current step */}
          <div className="bg-black/20 backdrop-blur-lg border border-white/10 rounded-lg p-8">
            {step === 1 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">1. Choose a Package</h2>
                 <div className="grid md:grid-cols-3 gap-6">
                  {packages.map(p => (
                    <div
                      key={p.id}
                      onClick={() => setPkgId(p.id)}
                      className={`cursor-pointer rounded-xl p-6 transition-all duration-300 transform hover:-translate-y-1 ${
                        pkgId === p.id 
                          ? 'bg-brand-gold/10 border-2 border-brand-gold shadow-lg shadow-brand-gold/10' 
                          : 'bg-white/5 border border-white/20 hover:border-white/40'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-white">{p.name}</h3>
                        {pkgId === p.id && <CheckCircleIcon className="w-6 h-6 text-brand-gold" />}
                      </div>
                      <p className="text-sm text-brand-muted mt-2 h-10">{p.desc}</p>
                      <div className="mt-6">
                        <span className="text-4xl font-extrabold text-white">₵{p.price}</span>
                        <span className="text-brand-muted"> / {p.duration} min</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">2. Pick Date & Time</h2>
                <div className="flex items-center gap-4 mb-6 p-4 bg-white/5 rounded-lg">
                  <label htmlFor="date-picker" className="font-semibold text-white">Selected Date:</label>
                  <input type="date" id="date-picker" value={dateStr} onChange={e => setDateStr(e.target.value)} min={todayISO} className="bg-gray-800 border border-gray-600 rounded p-2 text-white" />
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {slots.length > 0 ? slots.map((s, i) => (
                    <button key={i} onClick={() => handleSlotPick(s)} className="p-3 text-center rounded-lg bg-white/5 border border-white/20 font-semibold text-white transition-all duration-200 hover:bg-brand-gold hover:text-black hover:border-brand-gold transform hover:scale-105">
                      {formatTime(s.start)}
                    </button>
                  )) : <p className="col-span-full text-center text-brand-muted py-8">No available slots for this day. Please try another date.</p>}
                </div>
              </div>
            )}
            {step === 3 && (
                 <div>
                    <h2 className="text-2xl font-bold text-white mb-6">3. Select Add-ons</h2>
                    <div className="space-y-4">
                        {addons.map(a => (
                            <div key={a.id} className="flex items-center justify-between bg-white/5 p-4 rounded-lg">
                                <div>
                                    <div className="font-medium text-white">{a.name}</div>
                                    <div className="text-sm text-brand-muted">₵{a.price}</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setAddonState(s => ({...s, [a.id]: Math.max(0, (s[a.id] || 0) - 1)}))} className="w-8 h-8 rounded-full bg-gray-700 hover:bg-gray-600 transition">-</button>
                                    <span className="w-8 text-center font-bold text-lg">{addonState[a.id] || 0}</span>
                                    <button onClick={() => setAddonState(s => ({...s, [a.id]: (s[a.id] || 0) + 1}))} className="w-8 h-8 rounded-full bg-brand-gold text-gray-900 hover:bg-brand-gold-dark transition">+</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {step === 4 && (
                <div>
                    <h2 className="text-2xl font-bold text-white mb-6">4. Your Details</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-brand-muted mb-1">Full Name</label>
                            <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded p-2 focus:ring-1 focus:ring-brand-gold focus:outline-none" />
                            {formErrors.name && <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm text-brand-muted mb-1">Email</label>
                            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded p-2 focus:ring-1 focus:ring-brand-gold focus:outline-none" />
                            {formErrors.email && <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-sm text-brand-muted mb-1">Phone</label>
                            <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded p-2 focus:ring-1 focus:ring-brand-gold focus:outline-none" />
                            {formErrors.phone && <p className="text-red-400 text-xs mt-1">{formErrors.phone}</p>}
                        </div>
                    </div>
                    <div className="mt-6 flex items-start gap-3 p-4 bg-white/5 rounded-lg">
                        <input type="checkbox" id="agree" checked={form.agree} onChange={e => setForm({...form, agree: e.target.checked})} className="mt-1 h-4 w-4 rounded border-gray-300 text-brand-gold focus:ring-brand-gold" />
                        <label htmlFor="agree" className="text-sm text-brand-muted">I have read and agree to the studio's cancellation and rescheduling policy.</label>
                    </div>
                     {formErrors.agree && <p className="text-red-400 text-xs mt-1">{formErrors.agree}</p>}
                </div>
            )}
            {step === 5 && (
                <div>
                    <h2 className="text-2xl font-bold text-white mb-6">5. Review & Pay</h2>
                    <p className="text-brand-muted mb-4">Your selected time is held. Please complete payment within the remaining time to confirm your booking.</p>
                    {holdRemaining > 0 && <p className="text-amber-400 font-bold text-lg mb-6">Time left: {Math.floor(holdRemaining/60)}:{String(holdRemaining%60).padStart(2, '0')}</p>}
                    <button onClick={payWithPaystack} className="w-full flex items-center justify-center gap-3 bg-brand-gold text-gray-900 font-bold py-3 px-6 rounded-lg transition hover:bg-brand-gold-dark">
                        <CreditCardIcon className="w-6 h-6" /> Pay ₵{total} Securely
                    </button>
                </div>
            )}
             {step === 6 && (
                <div className="text-center py-10">
                    <CheckCircleIcon className="w-16 h-16 text-brand-gold mx-auto mb-4"/>
                    <h2 className="text-3xl font-bold text-white">Booking Confirmed! (Test)</h2>
                    <p className="text-brand-muted mt-2">A calendar invite (.ics) has been downloaded. Please add it to your calendar.</p>
                    <button onClick={() => window.location.reload()} className="mt-6 bg-brand-gold text-gray-900 font-bold py-2 px-6 rounded-lg hover:bg-brand-gold-dark transition">Book Another Session</button>
                </div>
            )}

            {step < 5 && (
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-white/10">
                <button onClick={() => setStep(s => s - 1)} disabled={step === 1} className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:bg-white/10 transition disabled:opacity-50 disabled:cursor-not-allowed">
                  <ArrowLeftIcon className="w-4 h-4" /> Back
                </button>
                <button onClick={handleNextStep} className="flex items-center gap-2 px-6 py-2 bg-brand-gold text-gray-900 font-bold rounded-lg hover:bg-brand-gold-dark transition">
                  Next <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
        
        <aside className="lg:sticky lg:top-24 space-y-6">
          <div className="bg-brand-surface border border-white/10 rounded-lg">
            <div className="p-4 border-b border-white/10 font-bold text-white">Booking Steps</div>
            <div className="p-4">
              {steps.map(s => <StepIndicator key={s.number} currentStep={step} step={s.number} title={s.title} icon={s.icon} />)}
            </div>
          </div>
          <Summary slotStart={slotStart} pkg={selectedPkg} addonState={addonState} total={total} />
        </aside>
      </div>
    </div>
  );
}