import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wind, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import FAQSection from '../components/FAQSection';
import TestimonialSection from '../components/TestimonialSection';

const MOCK_PLANS = [
  {
    id: 'oxxy_everyday',
    title: 'OXXY EVERYDAY',
    description: 'GUARANTEED ANNUAL SAVINGS of Rs. 40000*',
    originalPrice: 'Rs. 2000',
    price: 'Rs. 999',
    price_value: 999,
    period: 'Month',
    themeColor: '#0c5c4e', // Dark teal/green
    features: [
      'Works on Bills up to 10 Lacs',
      'Works on OPD',
      'Applicable on New Diseases',
      'Works on Eye & Dental Check ups',
      'Age limit Upto 70 Years',
      'Up to 20% Instant Discounts on all Treatments',
      '50 Medical Records on Cloud for Free',
      'Appointment Booking',
      'Activation in 72 Hours',
      'Health Screening Not Required'
    ]
  },
  {
    id: 'oxxy_vital',
    title: 'OXXY VITAL',
    description: 'GUARANTEED ANNUAL SAVINGS of Rs. 60000*',
    originalPrice: 'Rs. 4000',
    price: 'Rs. 1999',
    price_value: 1999,
    period: 'Month',
    themeColor: '#8a9dc3', // Slate Purple
    features: [
      'Works on Bills up to 20 Lacs',
      'Works on OPD & IPD',
      'Applicable on New Diseases',
      'Works on Eye, Dental & Skin Check ups',
      'Age limit Upto 75 Years',
      'Up to 25% Instant Discounts on all Treatments',
      '100 Medical Records on Cloud for Free',
      'Priority Appointment Booking',
      'Activation in 48 Hours',
      'Health Screening Not Required',
      'Works during Pregnancy',
      'No Treatment Exclusion'
    ]
  },
  {
    id: 'oxxy_thrive',
    title: 'OXXY THRIVE',
    description: 'GUARANTEED ANNUAL SAVINGS of Rs. 100000*',
    originalPrice: 'Rs. 6000',
    price: 'Rs. 2999',
    price_value: 2999,
    period: 'Month',
    themeColor: '#368e8e', // Teal
    features: [
      'Works on Bills up to 30 Lacs',
      'Works on OPD & IPD',
      'Applicable on New & Pre-Existing Diseases',
      'Works on Eye, Dental & Skin Treatments',
      'Age limit Upto 80 Years',
      'Up to 30% Instant Discounts on all Treatments',
      '200 Medical Records on Cloud for Free',
      'Priority Appointment Booking',
      'Activation in 24 Hours',
      'Health Screening Not Required',
      'Works during Pregnancy',
      'No Treatment Exclusion',
      'Good for Cancers & Heart Patients'
    ]
  },
  {
    id: 'oxxy_infinity',
    title: 'OXXY INFINITY',
    description: 'GUARANTEED ANNUAL SAVINGS of Rs. 140000*',
    originalPrice: 'Rs. 8000',
    price: 'Rs. 3999',
    price_value: 3999,
    period: 'Month',
    badge: 'Ultimate',
    themeColor: '#00e7a8', // Bright Cyan/Green
    features: [
      'Works on Bills with No Upper Limit',
      'Works on OPD & IPD',
      'Applicable on New & Pre-Existing Diseases',
      'Works on Eye, Dental, Skin & Cosmetic Treatments',
      'No Age limit',
      'Up to 40% Instant Discounts on all Treatments',
      '500 Medical Records on Cloud for Free',
      'Priority Appointment Booking',
      'Activation in 24 Hours',
      'Health Screening Not Required',
      'Works during Pregnancy',
      'No Treatment Exclusion',
      'Good for Covid, Cancers & Heart Patients'
    ]
  }
];

const Home = () => {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    // In a real app, we'd fetch from Supabase.
    // For now, setting mock data directly for immediate preview.
    setPlans(MOCK_PLANS);
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden flex items-center justify-center min-h-[90vh]">
        {/* Abstract animated background */}
        <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
               duration: 6,
               repeat: Infinity,
               ease: "easeInOut"
            }}
            className="w-[800px] h-[800px] rounded-full bg-gradient-to-tr from-emerald-100 to-white blur-3xl"
          />
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center max-w-4xl">
           <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
           >
              <div className="flex justify-center mb-8">
                 <ShieldCheck className="w-16 h-16 text-[#10B981] opacity-80" strokeWidth={1} />
              </div>
              <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-black text-gray-900 tracking-tighter leading-tight mb-8">
                Cut Medical Bills <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-emerald-400">Instantly.</span>
              </h1>
              <p className="text-lg md:text-2xl text-gray-500 font-medium mb-12 max-w-2xl mx-auto leading-relaxed">
                Oxxy helps you save up to 40% on hospital bills, diagnostics, lab tests & medicines. Experience instant discounts and priority booking.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                 <motion.a 
                   href="#plans"
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   className="bg-[#10B981] text-white px-8 py-4 rounded-full font-bold tracking-wide flex items-center gap-2 shadow-xl shadow-emerald-500/30 w-full sm:w-auto justify-center"
                 >
                   View Plans
                   <ArrowRight className="w-5 h-5" />
                 </motion.a>
              </div>
           </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="about" className="py-24 bg-white relative z-10">
         <div className="container mx-auto px-6 md:px-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto">
               <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-[#10B981] mb-6">
                     <Zap className="w-8 h-8" />
                  </div>
                  <h3 className="font-heading text-xl font-bold">Instant Discounts</h3>
                  <p className="text-gray-500">Save up to 40% immediately on hospital bills without any tedious claims process or exclusions.</p>
               </div>
               <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-[#10B981] mb-6">
                     <ShieldCheck className="w-8 h-8" />
                  </div>
                  <h3 className="font-heading text-xl font-bold">Comprehensive Coverage</h3>
                  <p className="text-gray-500">Applicable for OPD, IPD, pre-existing diseases, diagnostics, and medicines with no age limitations.</p>
               </div>
               <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-[#10B981] mb-6">
                     <Wind className="w-8 h-8" />
                  </div>
                  <h3 className="font-heading text-xl font-bold">Priority Booking</h3>
                  <p className="text-gray-500">Get fast-tracked access and appointments at India's largest healthcare network seamlessly.</p>
               </div>
            </div>
         </div>
      </section>

      {/* Pricing / Plans Section */}
      <section id="plans" className="py-24 md:py-32 relative z-10 bg-gradient-to-b from-white to-emerald-50/50">
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="font-heading text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
              Choose Your Plan
            </h2>
            <p className="text-lg text-gray-500">
              Join millions of users cutting their medical expenses. Select the plan that fits your healthcare needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto items-stretch px-4">
            {plans.map((plan) => (
              <ProductCard key={plan.id} product={plan} />
            ))}
          </div>
        </div>
      </section>

      <TestimonialSection />

      <FAQSection />
    </div>
  );
};

export default Home;
