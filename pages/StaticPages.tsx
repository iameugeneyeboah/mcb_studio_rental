import React from 'react';
import { Link } from 'react-router-dom';
import { packages } from '../utils/booking';
import { PhoneIcon, MailIcon, ArrowRightIcon } from '../components/Icons';

// --- Packages Page ---
export const PackagesPage: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-center">Our Packages</h1>
    <p className="mt-4 text-lg text-brand-muted text-center max-w-2xl mx-auto">
      Choose the perfect package for your project. All packages include access to our standard lighting and grip equipment.
    </p>
    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
      {packages.map((p) => (
        <div key={p.id} className="bg-brand-surface border border-white/10 rounded-lg p-8 flex flex-col">
          <h2 className="text-2xl font-bold text-brand-gold">{p.name}</h2>
          <p className="mt-2 text-brand-muted">{p.desc}</p>
          <div className="my-6">
            <span className="text-5xl font-extrabold text-white">₵{p.price}</span>
            <span className="text-brand-muted"> / {p.duration / 60} hr{p.duration > 60 ? 's' : ''}</span>
          </div>
          <Link
            to="/book"
            className="mt-auto w-full inline-flex items-center justify-center gap-2 rounded-md bg-brand-gold px-6 py-3 text-base font-bold text-gray-900 transition hover:bg-brand-gold-dark"
          >
            Book Now <ArrowRightIcon className="w-5 h-5" />
          </Link>
        </div>
      ))}
    </div>
  </div>
);

// --- Gallery Page ---
export const GalleryPage: React.FC = () => {
  const images = [
    { src: "https://images.unsplash.com/photo-1544005313-94ddf0286de2?q=80&w=800&auto=format&fit=crop", alt: "Dramatic studio portrait" },
    { src: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200&auto=format&fit=crop", alt: "High-fashion shoot with colored backdrop" },
    { src: "https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=800&auto=format&fit=crop", alt: "Clean product photography shot" },
    { src: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop", alt: "Creative lighting setup in the studio" },
    { src: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1200&auto=format&fit=crop", alt: "Band photoshoot with multiple lights" },
    { src: "https://images.unsplash.com/photo-1544621037-975e5a260846?q=80&w=1200&auto=format&fit=crop", alt: "Dancer captured mid-motion" },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-center">Gallery</h1>
      <p className="mt-4 text-lg text-brand-muted text-center max-w-2xl mx-auto">
        A glimpse of the creative possibilities at MCB Studio.
      </p>
      <div className="mt-12 columns-1 sm:columns-2 md:columns-3 gap-4">
        {images.map((img, i) => (
          <img key={i} src={img.src} alt={img.alt} className="mb-4 rounded-lg shadow-lg w-full h-auto align-middle transition-transform hover:scale-105" />
        ))}
      </div>
    </div>
  );
};

// --- Policy Page ---
export const PolicyPage: React.FC = () => (
  <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Studio Policy</h1>
    <div className="mt-8 prose prose-invert prose-lg text-brand-muted max-w-none space-y-4">
      <h2 className="text-white">Rescheduling & Cancellation</h2>
      <p>We understand that plans can change. To be fair to all our clients, we adhere to the following policy:</p>
      <ul>
        <li><strong>Greater than 48 hours notice:</strong> Free reschedule (one time only) or full refund.</li>
        <li><strong>24-48 hours notice:</strong> 50% refund. Rescheduling is not available.</li>
        <li><strong>Less than 24 hours notice:</strong> Non-refundable and non-reschedulable.</li>
      </ul>
      <h2 className="text-white">Studio Usage</h2>
      <ul>
        <li>Your session starts and ends at the booked time. Please account for setup and teardown within your slot.</li>
        <li>Overtime is billed in 30-minute increments at the standard hourly rate.</li>
        <li>Any damage to equipment or studio property will be billed at the full replacement cost.</li>
        <li>Please leave the studio in the condition you found it. A cleaning fee may apply if the studio is left excessively messy.</li>
      </ul>
    </div>
  </div>
);

// --- Directions Page ---
export const DirectionsPage: React.FC = () => (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <div className="text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Find Our Studio</h1>
        <p className="mt-4 text-lg text-brand-muted max-w-2xl mx-auto">
          We are conveniently located in Lapaz, Accra. Use the map below for interactive directions.
        </p>
      </div>
      <div className="mt-12">
        <iframe
          className="w-full h-96 rounded-lg border-2 border-white/10"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3970.548489659929!2d-0.2458485856958896!3d5.630018595919694!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xfdf9a26359f4857%3A0x6198f1618357593!2sLapaz%2C%20Accra!5e0!3m2!1sen!2sgh!4v1688550000001"
        ></iframe>
      </div>
    </div>
);

// --- Contact Page ---
export const ContactPage: React.FC = () => (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16 text-center">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Get In Touch</h1>
        <p className="mt-4 text-lg text-brand-muted">
          Reach out for custom inquiries, full-day rentals, or any other questions.
        </p>
        <div className="mt-8 space-y-4 inline-flex flex-col items-start">
          <a href="tel:+233550000000" className="flex items-center gap-4 text-lg text-white hover:text-brand-gold transition">
            <PhoneIcon className="w-6 h-6 text-brand-gold" />
            +233 55 000 0000
          </a>
          <a href="mailto:bookings@mcbstudiopro.com" className="flex items-center gap-4 text-lg text-white hover:text-brand-gold transition">
            <MailIcon className="w-6 h-6 text-brand-gold" />
            bookings@mcbstudiopro.com
          </a>
        </div>
      </div>
    </div>
);