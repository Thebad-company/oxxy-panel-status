import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, ArrowRight, ShieldCheck, ChevronDown, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Onboarding = () => {
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        interested_plan_id: ''
    });
    const [plans, setPlans] = useState([]);
    const [showPlans, setShowPlans] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchPlans = async () => {
            try {
                const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
                const response = await fetch(`${API_BASE_URL}/plans`);
                const data = await response.json();
                if (data.success) {
                    setPlans(data.plans);
                }
            } catch (err) {
                console.error('Failed to fetch plans:', err);
            }
        };
        fetchPlans();
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const token = localStorage.getItem('token');
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';

        try {
            const response = await fetch(`${API_BASE_URL}/user/profile`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            if (data.success) {
                // Update local user object if needed
                navigate('/dashboard');
            }
        } catch (err) {
            console.error('Onboarding failed:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen pt-24 pb-12 flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30">
            <div className="container mx-auto px-6 relative flex justify-center">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-200/20 blur-[100px] rounded-full -z-10" />
                
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-xl"
                >
                    <div className="bg-white/80 backdrop-blur-2xl p-10 rounded-[40px] shadow-2xl shadow-emerald-900/5 border border-white/50 relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 to-[#10B981]" />

                        <div className="text-center mb-10">
                            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Package className="w-8 h-8 text-[#10B981]" />
                            </div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Complete Your Profile</h1>
                            <p className="text-gray-500 font-medium">Almost there! Just a few more details before we set up your dashboard.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-6">
                                <div className="space-y-1.5 text-left">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <input 
                                        required
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                                        type="text" 
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-gray-900 font-bold placeholder:text-gray-300 transition-all outline-none"
                                        placeholder="Enter your name"
                                    />
                                </div>

                                <div className="space-y-1.5 text-left">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                                    <input 
                                        required
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                        type="tel" 
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-gray-900 font-bold placeholder:text-gray-300 transition-all outline-none"
                                        placeholder="9876543210"
                                    />
                                </div>

                                <div className="space-y-3 text-left">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Select Interested Plan</label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                                        {plans.map(plan => (
                                            <div 
                                                key={plan.id}
                                                onClick={() => setFormData({...formData, interested_plan_id: plan.id})}
                                                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer group ${
                                                    formData.interested_plan_id === plan.id 
                                                        ? 'border-[#10B981] bg-emerald-50/50 shadow-lg shadow-emerald-500/10' 
                                                        : 'border-gray-100 bg-white hover:border-emerald-100'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between mb-1">
                                                    <p className={`font-black text-sm uppercase tracking-tight transition-colors ${
                                                        formData.interested_plan_id === plan.id ? 'text-emerald-600' : 'text-gray-900'
                                                    }`}>
                                                        {plan.title}
                                                    </p>
                                                    {formData.interested_plan_id === plan.id && (
                                                        <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                                                    )}
                                                </div>
                                                <p className="text-lg font-black text-gray-900">₹{plan.price.toLocaleString('en-IN')}</p>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{plan.duration}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button 
                                disabled={isSubmitting || !formData.interested_plan_id}
                                type="submit"
                                className="w-full py-4 bg-[#10B981] text-white rounded-2xl font-bold shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? 'Saving Details...' : 'Enter My Dashboard'}
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </form>
                    </div>
                    
                    <div className="mt-8 flex items-center justify-center gap-2 text-gray-400">
                        <ShieldCheck className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">Secure Healthcare Setup</span>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Onboarding;
