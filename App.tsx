import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link, NavLink, Outlet } from 'react-router-dom';

// Import pages
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import AIIdeasPage from './pages/AIIdeasPage';
import { PackagesPage, GalleryPage, PolicyPage, ContactPage, DirectionsPage } from './pages/StaticPages';
import { CameraIcon, MapPinIcon, MenuIcon, XIcon } from './components/Icons';

// Navigation links
const navLinks = [
  { name: 'Packages', href: '/packages' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Directions', href: '/directions' },
  { name: 'Studio Policy', href: '/policy' },
  { name: 'Contact', href: '/contact' },
];

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-brand-bg/80 backdrop-blur-lg sticky top-0 z-50 border-b border-white/10">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <CameraIcon className="h-8 w-8 text-brand-gold" />
              <span className="text-xl font-bold text-white tracking-wider">MCB Studio</span>
            </Link>
          </div>
          <div className="hidden md:flex md:items-center md:space-x-8">
            {navLinks.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors hover:text-brand-gold ${isActive ? 'text-brand-gold' : 'text-brand-muted'}`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </div>
          <div className="hidden md:block">
            <Link
              to="/book"
              className="rounded-full bg-brand-gold px-5 py-2.5 text-sm font-bold text-gray-900 transition hover:bg-brand-gold-dark"
            >
              Book Now
            </Link>
          </div>
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <XIcon className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <MenuIcon className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="space-y-1 px-2 pt-2 pb-3 sm:px-3">
            {navLinks.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2 text-base font-medium ${isActive ? 'bg-brand-gold text-black' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </div>
          <div className="border-t border-gray-700 pb-3 pt-4">
             <div className="px-5">
                <Link
                  to="/book"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full text-center rounded-md bg-brand-gold px-5 py-2.5 text-base font-bold text-gray-900 transition hover:bg-brand-gold-dark"
                >
                  Book Now
                </Link>
             </div>
          </div>
        </div>
      )}
    </header>
  );
};

const Footer: React.FC = () => (
  <footer className="bg-brand-surface border-t border-white/10">
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
            <MapPinIcon className="h-5 w-5 text-brand-muted" />
            <span className="text-sm text-brand-muted">Lapaz, Accra, Ghana</span>
        </div>
        <div className="flex space-x-6">
            <Link to="/directions" className="text-sm text-brand-muted hover:text-brand-gold">Directions</Link>
            <Link to="/policy" className="text-sm text-brand-muted hover:text-brand-gold">Studio Policy</Link>
            <Link to="/contact" className="text-sm text-brand-muted hover:text-brand-gold">Contact Us</Link>
        </div>
        <p className="text-sm text-brand-muted">&copy; {new Date().getFullYear()} MCB Studio Pro. All rights reserved.</p>
      </div>
    </div>
  </footer>
);


const Layout: React.FC = () => {
    return (
        <div className="min-h-screen bg-brand-bg text-white font-sans">
            <Header />
            <main>
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="book" element={<BookingPage />} />
          <Route path="packages" element={<PackagesPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="ai-ideas" element={<AIIdeasPage />} />
          <Route path="directions" element={<DirectionsPage />} />
          <Route path="policy" element={<PolicyPage />} />
          <Route path="contact" element={<ContactPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;