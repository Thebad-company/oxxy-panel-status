import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';
import { Check, ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [successDetails, setSuccessDetails] = useState({ orderId: '', planTitle: '' });

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: ''
  });

  // Pre-fill form and enforce login
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (!token) {
      // Redirect to login if not authenticated
      navigate('/login?redirect=checkout');
      return;
    }

    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setFormData({
          email: user.email || '',
          name: user.full_name || user.name || '',
          phone: user.phone || ''
        });
      } catch (err) {
        console.error('Failed to parse saved user:', err);
      }
    }
  }, [navigate]);

  // Check for successful payment redirect
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const orderId = params.get('order_id');

    if (orderId && !isSuccess) {
      verifyPayment(orderId);
    }
  }, [location.search]);

  const verifyPayment = async (orderId, attempt = 1) => {
    setIsVerifying(true);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
      const response = await fetch(`${API_BASE_URL}/payment/verify/${orderId}`);
      const data = await response.json();

      if (data.success && data.status === 'PAID') {
        setIsSuccess(true);
        setSuccessDetails({ orderId, planTitle: data.plan_title || 'OXXY Plan' });
        clearCart();
        // Redirect to dashboard after 8 seconds (give more time to read details)
        setTimeout(() => navigate('/dashboard'), 8000);
      } else if (data.status === 'PENDING' && attempt < 5) {
        console.log(`[Payment Verify] Still PENDING. Retry attempt ${attempt + 1}/5...`);
        // Wait 2 seconds before retrying
        setTimeout(() => verifyPayment(orderId, attempt + 1), 2000);
      } else {
        console.warn('[Payment Warning] Order not paid yet or failed verification after retries');
        setIsVerifying(false);
      }
    } catch (err) {
      console.error('[Verify Error]', err);
      setIsVerifying(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckout = async (e) => {
    e.submitter?.blur(); // Prevent keeping focus on button
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
      const response = await fetch(`${API_BASE_URL}/payment/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: cartTotal,
          customer: formData,
          items: cart.map(i => i.id)
        })
      });
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.details || 'Failed to create order');
      }

      // Initialize Cashfree Checkout
      const cashfree = window.Cashfree({
        mode: import.meta.env.VITE_CASHFREE_MODE === 'production' ? 'production' : 'sandbox'
      });

      const checkoutOptions = {
        paymentSessionId: data.payment_session_id,
        redirectTarget: "_self", // Or "_modal" for popup
      };

      await cashfree.checkout(checkoutOptions);
      
    } catch (err) {
      console.error('Payment Error:', err);
      alert('Payment failed to initialize: ' + err.message);
      setIsProcessing(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <div className="w-16 h-16 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Your Payment</h2>
        <p className="text-gray-500">Please wait while we confirm your transaction with Cashfree...</p>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#E6F0FF] flex items-center justify-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-10 rounded-3xl shadow-xl max-w-md w-full text-center border border-white"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
            <Check className="w-10 h-10 stroke-[3]" />
          </div>
          <h2 className="font-heading text-3xl font-bold mb-2">Payment Successful</h2>
          <p className="text-gray-500 mb-6">
            Welcome to the Oxxy family! Your medical savings plan is now active.
          </p>
          
          <div className="bg-gray-50 rounded-2xl p-6 mb-8 space-y-3 text-left border border-gray-100">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Order ID</span>
              <span className="text-gray-900 font-mono font-bold">{successDetails.orderId}</span>
            </div>
            <div className="flex justify-between items-center text-sm pt-3 border-t border-gray-100">
              <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Plan Activated</span>
              <span className="text-[#10B981] font-bold">{successDetails.planTitle}</span>
            </div>
          </div>

          <p className="text-xs text-gray-400 mb-2 italic">Redirecting to your dashboard in a few seconds...</p>
          <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 8 }}
                className="bg-[#10B981] h-full"
             />
          </div>
        </motion.div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <Link to="/" className="text-[#10B981] font-medium hover:underline flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-20">
      <div className="container mx-auto px-6 max-w-6xl">
        <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-[#10B981] mb-10 transition-colors w-max">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Plans</span>
        </Link>
        
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left Column - Form */}
          <div className="flex-1">
            <h1 className="font-heading text-4xl font-black text-gray-900 tracking-tight mb-8">
              Secure Checkout
            </h1>
            
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-8">
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="font-heading text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-emerald-50 text-[#10B981] flex items-center justify-center text-sm">1</span>
                  Contact Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address (Linked to Account)</label>
                    <input 
                      type="email" 
                      name="email"
                      required
                      readOnly
                      value={formData.email}
                      className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-100 text-gray-500 cursor-not-allowed focus:outline-none font-medium" 
                      placeholder="you@example.com"
                    />
                    <p className="text-[10px] text-gray-400 mt-1 ml-1 tracking-tight">
                      This email is linked to your Oxxy profile and cannot be changed during checkout.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                      <input 
                        type="text" 
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#10B981]/50 focus:border-[#10B981] transition-all bg-gray-50 focus:bg-white" 
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      <input 
                        type="tel" 
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#10B981]/50 focus:border-[#10B981] transition-all bg-gray-50 focus:bg-white" 
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <div className="flex items-center gap-3 text-sm text-gray-500 px-4">
                 <ShieldCheck className="w-5 h-5 text-green-500" />
                 <span>Payments are securely processed via 256-bit SSL encryption.</span>
              </div>
            </form>
          </div>

          {/* Right Column - Order Summary */}
          <div className="w-full lg:w-[450px]">
             <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-gray-100 sticky top-32">
                <h2 className="font-heading text-xl font-bold mb-6">Order Summary</h2>
                
                <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center pb-4 border-b border-gray-50 last:border-0">
                      <div>
                        <h4 className="font-bold text-gray-900">{item.title}</h4>
                        <p className="text-sm text-gray-500 tracking-wide">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold">₹{(item.price_value * item.quantity).toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-gray-100 space-y-3 mb-8">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Taxes & Fees</span>
                    <span>Calculated at next step</span>
                  </div>
                  <div className="flex justify-between font-heading font-black text-2xl text-gray-900 pt-4">
                    <span>Total</span>
                    <span className="text-[#10B981]">₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <button 
                  type="submit"
                  form="checkout-form"
                  disabled={isProcessing}
                  className="w-full bg-[#10B981] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#047857] transition-colors shadow-xl shadow-emerald-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                     <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                     </>
                  ) : (
                     'Pay Securely'
                  )}
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
