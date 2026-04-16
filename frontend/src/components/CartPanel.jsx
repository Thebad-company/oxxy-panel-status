import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { X, Minus, Plus, ShoppingBag, ArrowRight, Wind } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CartPanel = () => {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, cartTotal, cartItemCount } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50"
          />
          
          {/* Cart Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100 pb-5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#10B981]" />
                <h2 className="font-heading font-bold text-xl text-gray-900">Your Cart</h2>
                <span className="bg-emerald-100 text-[#10B981] text-xs font-bold px-2 py-0.5 rounded-full ml-2">
                  {cartItemCount}
                </span>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-gray-500">
                  <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-[#10B981]">
                    <ShoppingBag className="w-8 h-8 opacity-50" />
                  </div>
                  <div>
                    <p className="font-medium text-lg text-gray-900">Your cart feels light.</p>
                    <p className="text-sm mt-1">Take a deep breath and add some plans.</p>
                  </div>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="mt-4 text-[#10B981] font-medium hover:underline"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {cart.map((item) => (
                    <motion.div layout key={item.id} className="flex gap-4 group">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#E6F0FF] to-white border border-emerald-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {item.image ? (
                           <img src={item.image} alt={item.title} className="w-12 h-12 object-contain" />
                        ) : (
                             <Wind className="w-8 h-8 text-[#10B981]" />
                        )}
                      </div>
                      
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="font-heading font-bold text-gray-900 leading-tight">{item.title}</h3>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-gray-400 hover:text-[#FF4A5A] transition-colors p-1 opacity-0 group-hover:opacity-100"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-sm font-medium text-gray-500 mt-1">{item.price}</p>
                        </div>
                        
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center bg-gray-50 rounded-full border border-gray-100">
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-[#10B981]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-[#10B981]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="font-bold text-gray-900">
                            ₹{(item.price_value * item.quantity).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-4 relative">
                <div className="flex justify-between items-center bg-white px-4 py-3 rounded-xl border border-gray-200 shadow-sm">
                  <span className="text-gray-600 font-medium tracking-wide">Subtotal</span>
                  <span className="font-heading font-bold text-xl tracking-tight text-[#10B981]">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-[#10B981] text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-[#047857] transition-colors shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5"
                >
                  Proceed to Secure Checkout
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartPanel;
