import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowRight, ShieldCheck, KeyRound, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('email'); // 'email', 'otp', or 'password'
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Scroll to top when switching steps
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const handleNext = async (e) => {
    e.preventDefault();
    if (email === 'admin@oxxy.in') {
        setStep('password');
        return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const params = new URLSearchParams(window.location.search);
      const source = params.get('utm_source') || 'direct';
      const response = await axios.post(`${API_BASE_URL}/auth/send-otp`, { email, source });
      if (response.data.success) {
        setStep('otp');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/admin');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const params = new URLSearchParams(window.location.search);
      const source = params.get('utm_source') || 'direct';
      const response = await axios.post(`${API_BASE_URL}/auth/verify-otp`, { email, otp, source });
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        const params = new URLSearchParams(window.location.search);
        const redirectTo = params.get('redirect');
        
        if (redirectTo === 'checkout') {
          navigate('/checkout');
        } else if (response.data.user?.role === 'admin') {
          navigate('/admin');
        } else if (!response.data.user?.full_name) {
          navigate('/onboarding');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30 text-left">
      <div className="container mx-auto px-6 relative flex justify-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-200/20 blur-[100px] rounded-full -z-10" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/80 backdrop-blur-2xl p-10 rounded-[40px] shadow-2xl shadow-emerald-900/5 border border-white/50 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 to-[#10B981]" />

            <div className="text-center mb-10">
              <Link to="/" className="inline-flex items-center gap-2 mb-6 group">
                <img src="/oxxy_logo.png" alt="Oxxy" className="h-10 w-auto" />
              </Link>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">
                {step === 'email' ? 'Welcome Back' : step === 'password' ? 'Admin Access' : 'Confirm Identity'}
              </h1>
              <p className="text-gray-500 font-medium text-sm">
                {step === 'email' ? 'Enter your email to receive a login code' : step === 'password' ? 'Enter your admin password' : `We've sent a 6-digit code to ${email}`}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {step === 'email' ? (
                <motion.form 
                  key="email-form"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleNext} 
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  {error && <p className="text-red-500 text-sm font-bold text-center">{error}</p>}

                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full bg-[#10B981] text-white py-4 rounded-2xl font-bold tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 transition-all disabled:opacity-70"
                  >
                    {isLoading ? (
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        {email === 'admin@oxxy.in' ? 'Next' : 'Get Login Code'}
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </motion.button>
                </motion.form>
              ) : step === 'password' ? (
                <motion.form 
                  key="password-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleAdminLogin} 
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider">Admin Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input 
                        type="password" 
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  {error && <p className="text-red-500 text-sm font-bold text-center">{error}</p>}

                  <div className="flex flex-col gap-3">
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-black/10 hover:bg-black transition-all disabled:opacity-70"
                    >
                      {isLoading ? (
                        <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        'Admin Login'
                      )}
                    </motion.button>
                    
                    <button 
                      type="button" 
                      onClick={() => setStep('email')}
                      className="flex items-center justify-center gap-2 text-gray-500 font-bold hover:text-gray-800 transition-colors py-2 text-sm"
                    >
                      <ArrowLeft className="w-4 h-4" /> Use Another Email
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.form 
                  key="otp-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleVerifyOTP} 
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider">6-Digit Code</label>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input 
                        type="text" 
                        required
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="000 000"
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-bold text-center tracking-[0.5em] text-xl text-gray-800"
                      />
                    </div>
                  </div>

                  {error && <p className="text-red-500 text-sm font-bold text-center">{error}</p>}

                  <div className="flex flex-col gap-3">
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full bg-[#10B981] text-white py-4 rounded-2xl font-bold tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 transition-all disabled:opacity-70"
                    >
                      {isLoading ? (
                        <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        'Verify & Login'
                      )}
                    </motion.button>
                    
                    <button 
                      type="button" 
                      onClick={() => setStep('email')}
                      className="flex items-center justify-center gap-2 text-gray-500 font-bold hover:text-gray-800 transition-colors py-2 text-sm"
                    >
                      <ArrowLeft className="w-4 h-4" /> Change Email
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>


          </div>
          
          <div className="mt-8 flex items-center justify-center gap-2 text-gray-400">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Secure Healthcare Access</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};


export default Login;
