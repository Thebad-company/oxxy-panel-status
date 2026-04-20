import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Wind, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartItemCount, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsMobileMenuOpen(false);
    navigate('/login');
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${isScrolled ? 'glass py-3' : 'bg-transparent py-6'
        }`}
    >
      <div className="container mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.5 }}
            className="flex items-center"
          >
            <img src="/oxxy_logo.png" alt="Oxxy" className="h-8 md:h-10 w-auto object-contain" />

          </motion.div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-10">
          <NavLink href="#about">Philosophy</NavLink>
          <NavLink href="#plans">Medical Plans</NavLink>
          <NavLink href="#testimonials">Testimonials</NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-gray-700 hover:text-[#10B981] transition-colors duration-300"
          >
            <ShoppingBag className="w-5 h-5" />
            <AnimatePresence>
              {cartItemCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute top-0 right-0 bg-[#FF4A5A] text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center -mt-1 -mr-1"
                >
                  {cartItemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {localStorage.getItem('token') ? (
            <div className="hidden md:flex items-center gap-3">
              {JSON.parse(localStorage.getItem('user'))?.role === 'admin' && (
                <Link to="/admin" className="flex items-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-full font-bold tracking-wide text-sm transition-all duration-300 hover:bg-black border border-gray-800">
                  Admin
                </Link>
              )}
              <Link to="/dashboard" className="flex items-center gap-2 bg-[#E6F0FF] text-[#10B981] px-6 py-2.5 rounded-full font-bold tracking-wide text-sm transition-all duration-300 hover:bg-emerald-50 border border-emerald-100">
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-500 hover:text-red-500 transition-colors duration-300 p-2"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (

            <Link to="/login" className="hidden md:flex bg-[#10B981] hover:bg-[#047857] text-white px-6 py-2.5 rounded-full font-medium tracking-wide text-sm transition-all duration-300 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-0.5">
              Log In
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-xl border-t border-gray-100 px-6 py-4 flex flex-col gap-4 overflow-hidden"
          >
            <MobileNavLink href="#about" onClick={() => setIsMobileMenuOpen(false)}>Philosophy</MobileNavLink>
            <MobileNavLink href="#plans" onClick={() => setIsMobileMenuOpen(false)}>Medical Plans</MobileNavLink>
            <MobileNavLink href="#testimonials" onClick={() => setIsMobileMenuOpen(false)}>Testimonials</MobileNavLink>

            {localStorage.getItem('token') ? (
              <>
                {JSON.parse(localStorage.getItem('user'))?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full bg-gray-900 text-white py-3 rounded-full font-bold mt-2 text-center"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full bg-[#E6F0FF] text-[#10B981] py-3 rounded-full font-bold mt-2 text-center"
                >
                  My Dashboard
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-full text-red-500 py-3 font-bold text-center"
                >
                  Log Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full bg-[#10B981] text-white py-3 rounded-full font-medium mt-2 text-center"
              >
                Log In
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

const NavLink = ({ href, children }) => {
  const navigate = useNavigate();
  const isHomePage = window.location.pathname === '/';

  const handleClick = (e) => {
    if (!isHomePage) {
      e.preventDefault();
      navigate('/' + href);
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className="text-sm font-medium text-gray-600 hover:text-[#10B981] transition-colors duration-300 relative group"
    >
      {children}
      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#10B981] transition-all duration-300 group-hover:w-full opacity-0 group-hover:opacity-100"></span>
    </a>
  );
};

const MobileNavLink = ({ href, onClick, children }) => {
  const navigate = useNavigate();
  const isHomePage = window.location.pathname === '/';

  const handleClick = (e) => {
    if (!isHomePage) {
      e.preventDefault();
      onClick();
      navigate('/' + href);
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className="text-lg font-medium text-gray-800 hover:text-[#10B981] py-2 border-b border-gray-100 transition-colors"
    >
      {children}
    </a>
  );
};

export default Navbar;
