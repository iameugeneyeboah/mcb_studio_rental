import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarIcon, CreditCardIcon, PackageIcon, ArrowRightIcon } from '../components/Icons';

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="bg-brand-surface p-6 rounded-lg border border-white/10 transition-all hover:border-brand-gold/50 hover:-translate-y-1">
    <div className="flex items-center gap-4">
      <div className="bg-brand-gold/10 p-3 rounded-full text-brand-gold">{icon}</div>
      <div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <p className="text-sm text-brand-muted">{children}</p>
      </div>
    </div>
  </div>
);

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-50 z-10"></div>
        <img
          src="https://img.freepik.com/premium-photo/photo-studio-setup-with-lighting-equipment-chairs-perfect-photography-projects_153912-145795.jpg"
          alt="Modern photography studio"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 mx-auto max-w-5xl px-4 py-24 sm:py-32 lg:py-40 text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Capture Your Vision.<br/> Book Our Studio in Minutes.
          </h1>
          <p className="mt-6 text-lg text-brand-muted max-w-2xl mx-auto">
            Professional gear, versatile sets, and a seamless online booking experience. Your next creative project starts here.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-8 py-3 text-lg font-bold text-gray-900 transition hover:bg-brand-gold-dark transform hover:scale-105"
            >
              Book Now <ArrowRightIcon className="w-5 h-5" />
            </Link>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-8 py-3 text-lg font-bold text-white transition hover:bg-white/20 transform hover:scale-105"
            >
              View Packages
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-brand-bg py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard icon={<CalendarIcon className="w-6 h-6" />} title="Instant Booking">
              Live availability with protected buffers. Secure your slot in minutes.
            </FeatureCard>
            <FeatureCard icon={<PackageIcon className="w-6 h-6" />} title="Pro-Grade Gear">
              Strobes, continuous lights, various backdrops, and audio equipment included.
            </FeatureCard>
            <FeatureCard icon={<CreditCardIcon className="w-6 h-6" />} title="Flexible Payments">
              Securely pay with Mobile Money or card. Your booking is confirmed instantly.
            </FeatureCard>
          </div>
        </div>
      </section>
    </>
  );
}