import React from 'react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { Check, ShieldCheck } from 'lucide-react';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const themeColor = product.themeColor || '#0055FF';

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`relative bg-white rounded-3xl flex flex-col justify-between overflow-hidden shadow-xl border-t-[16px]`}
      style={{ borderColor: themeColor, boxShadow: `0 20px 25px -5px ${themeColor}1a, 0 8px 10px -6px ${themeColor}1a` }}
    >
      <div className="p-8">
        <div className="flex justify-between items-start mb-6">
          <div className="p-4 rounded-2xl text-white shadow-md shadow-gray-200" style={{ backgroundColor: themeColor }}>
             {product.image ? (
                <img src={product.image} alt={product.title} className="w-8 h-8 object-contain" />
             ) : (
                <ShieldCheck className="w-8 h-8" />
             )}
          </div>
          {product.badge && (
            <span className="text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider" style={{ backgroundColor: `${themeColor}20`, color: themeColor }}>
              {product.badge}
            </span>
          )}
        </div>

        <h3 className="font-heading text-xl font-bold text-gray-900 mb-2">{product.title}</h3>
        <div className="font-bold leading-relaxed mb-6 px-3 py-1.5 rounded-lg inline-block text-xs uppercase tracking-wider bg-gray-100/80 text-gray-800 border border-gray-200">
           {product.description}
        </div>
        
        <div className="flex flex-col gap-1 mb-6">
          <div className="flex items-center gap-2">
             {product.originalPrice && (
                <span className="text-gray-400 font-bold line-through text-lg italic">
                   {product.originalPrice}
                </span>
             )}
             <span className="font-heading text-4xl font-black" style={{ color: themeColor, letterSpacing: '-0.03em' }}>
               {product.price}
             </span>
             {product.period && <span className="text-gray-500 font-medium mb-1 italic">/ {product.period}</span>}
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 mb-6">
          {product.features?.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <div className="mt-1 rounded-full p-[2px]" style={{ backgroundColor: themeColor, color: 'white' }}>
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span className="text-gray-600 font-medium text-sm leading-snug">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="p-4 flex gap-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 py-3 rounded-full font-bold transition-all duration-300 bg-black text-white hover:bg-gray-800"
        >
          KNOW MORE
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => addToCart(product)}
          className="flex-1 py-3 rounded-full font-bold transition-all duration-300 bg-black text-white hover:bg-gray-800"
        >
          BUY NOW
        </motion.button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
