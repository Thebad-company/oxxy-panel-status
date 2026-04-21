import React from 'react';
import { motion } from 'framer-motion';
import { 
    FileText, 
    User, 
    ShieldCheck, 
    PiggyBank, 
    CheckCircle, 
    Calendar, 
    Clock, 
    Phone, 
    Mail, 
    Star, 
    Layers, 
    Copy,
    Headset,
    PhoneCall,
    MessageCircle,
    Loader2
} from 'lucide-react';

const PremiumTracker = ({ profile, orders, plans }) => {
    const hasPaidOrder = orders?.some(o => o.status === 'PAID');
    
    // Find interested plan details
    const interestedPlan = plans?.find(p => p.id === profile?.interested_plan_id) || profile?.plans;
    
    // Formatting Date/Time
    const enquiryDate = profile?.created_at ? new Date(profile.created_at) : new Date();
    const formattedDate = enquiryDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const formattedTime = enquiryDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // REAL ID from profile
    const enquiryId = profile?.enquiry_id || (profile?.id ? `OX-${profile.id.slice(0, 6).toUpperCase()}` : 'OX-LOADING');

    const stages = [
        {
            id: 'enquiry',
            label: 'Enquiry',
            icon: <FileText className="w-5 h-5" />,
            status: !!profile?.full_name ? 'Completed' : 'Pending',
            data: {
                title: 'Your Details',
                rows: [
                    { icon: <User className="w-4 h-4" />, label: profile?.full_name || 'Oxxy Member' },
                    { icon: <Calendar className="w-4 h-4" />, label: formattedDate },
                    { icon: <Clock className="w-4 h-4" />, label: formattedTime }
                ]
            }
        },
        {
            id: 'plan',
            label: 'Plan Selected',
            icon: <ShieldCheck className="w-5 h-5" />,
            // Logic: COMPLETED if user has selected a plan ID (not null/empty) or lead_status is set
            status: (profile?.interested_plan_id || profile?.lead_status === 'package_interested' || hasPaidOrder) ? 'Completed' : 'Pending',
            data: {
                title: 'Your Plan',
                rows: [
                    { icon: <Star className="w-4 h-4" />, label: interestedPlan?.title || (profile?.interested_plan_id ? 'Plan Selected' : 'Not Selected') },
                    { icon: <Layers className="w-4 h-4" />, label: interestedPlan?.category_id === 'OPD' ? 'OPD Plan' : 'Health Plan' },
                    { icon: <ShieldCheck className="w-4 h-4" />, label: 'Standard Benefits Included' }
                ]
            }
        },
        {
            id: 'advisor',
            label: 'Advisor Assigned',
            icon: <User className="w-5 h-5" />,
            status: !!profile?.assigned_advisor_id ? 'Completed' : (profile?.interested_plan_id ? 'In Progress' : 'Pending'),
            data: {
                title: 'Your Advisor',
                rows: [
                    { 
                        icon: <User className="w-4 h-4" />, 
                        label: profile?.advisor?.full_name || 'Advisor 1' 
                    },
                    { icon: <Phone className="w-4 h-4" />, label: profile?.advisor?.phone || '+91 98XXX XXXXX' },
                    { icon: <Mail className="w-4 h-4" />, label: profile?.advisor?.email || 'expert@oxxy.in' }
                ]
            }
        },
        {
            id: 'savings',
            label: 'Potential Savings',
            icon: <PiggyBank className="w-5 h-5" />,
            status: !!profile?.potential_saving ? 'Completed' : (profile?.assigned_advisor_id ? 'In Progress' : 'Pending'),
            data: {
                title: 'You Could Save',
                savings: profile?.potential_saving || '₹25,000',
                note: '*Estimated annual savings'
            }
        },
        {
            id: 'activated',
            label: 'Plan Activated',
            icon: <CheckCircle className="w-5 h-5" />,
            status: hasPaidOrder ? 'Completed' : 'Pending',
            data: {
                title: 'Almost There',
                msg: hasPaidOrder ? 'Plan Active' : 'Waiting for final activation'
            }
        }
    ];

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Completed': return { color: '#10B981', bg: 'bg-[#10B981]', text: 'text-[#10B981]', light: 'bg-emerald-50/50', badge: 'bg-[#10B981] text-white', glow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]' };
            case 'In Progress': return { color: '#3B82F6', bg: 'bg-[#3B82F6]', text: 'text-[#3B82F6]', light: 'bg-blue-50/50', badge: 'bg-[#3B82F6] text-white', glow: 'shadow-[0_0_20px_rgba(59,130,246,0.3)]' };
            default: return { color: '#94A3B8', bg: 'bg-gray-300', text: 'text-gray-400', light: 'bg-gray-50/50', badge: 'bg-gray-100 text-gray-500', glow: '' };
        }
    };

    return (
        <div className="relative overflow-hidden rounded-[3rem] p-1 mb-12">
            {/* Mesh Gradient Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-30 pointer-events-none">
                <div className="absolute top-[10%] left-[20%] w-[40%] h-[40%] bg-emerald-200 blur-[100px] rounded-full animate-pulse" />
                <div className="absolute bottom-[10%] right-[20%] w-[40%] h-[40%] bg-blue-200 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
            </div>

            <div className="backdrop-blur-3xl bg-white/40 rounded-[3rem] p-6 md:p-12 border border-white/50 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)]">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 px-2">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight font-heading mb-2">Our <span className="text-[#10B981]">Journey</span> Together</h1>
                        <p className="text-sm md:text-base text-gray-500 font-medium max-w-lg">Tracking your progress towards medical freedom & maximum savings.</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/80 shadow-sm transition-transform hover:scale-105">
                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Enquiry Ref</span>
                        <span className="text-sm font-black text-blue-600 font-mono tracking-tighter">{enquiryId}</span>
                        <div onClick={() => {
                            navigator.clipboard.writeText(enquiryId);
                        }} className="group/copy flex items-center justify-center p-1.5 rounded-lg bg-gray-50 hover:bg-blue-50 transition-colors cursor-pointer">
                            <Copy className="w-3.5 h-3.5 text-gray-400 group-hover/copy:text-blue-500 transition-colors" />
                        </div>
                    </div>
                </div>

                {/* Progress Stepper Section */}
                <div className="relative mb-12 px-4 md:px-0 overflow-x-auto no-scrollbar">
                    <div className="min-w-[1200px] md:min-w-0">
                        {/* Connection Lines */}
                        <div className="absolute top-[32px] left-[10%] right-[10%] h-[4px] bg-gray-100 hidden md:block z-0 overflow-hidden rounded-full">
                            <div className="flex h-full w-full">
                                {stages.slice(0, -1).map((stage, idx) => {
                                    const isFilled = stage.status === 'Completed';
                                    const isCurrent = stage.status === 'In Progress';
                                    return (
                                        <div key={idx} className="flex-1 relative">
                                            <div className={`h-full transition-all duration-1000 ease-in-out ${isFilled ? 'bg-[#10B981]' : (isCurrent ? 'bg-gray-100' : 'bg-gray-100')}`} />
                                            {isCurrent && (
                                                <motion.div 
                                                    initial={{ left: '-100%' }}
                                                    animate={{ left: '100%' }}
                                                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                                    className="absolute top-0 w-1/2 h-full bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-50"
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex md:grid md:grid-cols-5 gap-12 md:gap-4 relative z-10">
                            {stages.map((stage, index) => {
                                const styles = getStatusStyles(stage.status);
                                const isCurrent = stage.status === 'In Progress' || (index === 0 && stage.status === 'Completed' && stages[1].status === 'Pending');
                                
                                return (
                                    <div key={stage.id} className="flex flex-col items-center flex-1 min-w-[200px] md:min-w-0">
                                        <motion.div 
                                            initial={false}
                                            animate={{ 
                                                scale: isCurrent ? 1.15 : 1,
                                                boxShadow: isCurrent ? '0 0 30px rgba(59, 130, 246, 0.4)' : '0 10px 20px rgba(0,0,0,0.05)'
                                            }}
                                            className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-500 border-4 border-white ${styles.bg} text-white mb-4 ${styles.glow}`}
                                        >
                                            {stage.status === 'Completed' ? <CheckCircle className="w-8 h-8" /> : stage.icon}
                                        </motion.div>
                                        <div className="flex flex-col items-center">
                                            <h3 className={`text-[12px] font-black uppercase tracking-widest mb-1 ${stage.status !== 'Pending' ? 'text-gray-900' : 'text-gray-400'}`}>
                                                {stage.label}
                                            </h3>
                                            <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${styles.light} ${styles.text} border border-white/50 backdrop-blur-sm`}>
                                                {stage.status}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Detailed Cards Section - Flexible Horizontal Flow */}
                <div className="flex md:flex-wrap lg:flex-nowrap gap-6 mb-8 overflow-x-auto pb-8 no-scrollbar scroll-smooth">
                    {stages.map((stage, index) => {
                        const styles = getStatusStyles(stage.status);
                        const isInProgress = stage.status === 'In Progress';
                        
                        return (
                            <motion.div 
                                key={stage.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: isInProgress ? 1.02 : 1 }}
                                whileHover={{ y: -8, scale: 1.03 }}
                                transition={{ delay: index * 0.05 }}
                                className={`flex-shrink-0 w-[300px] group relative bg-white/70 backdrop-blur-xl rounded-[2.5rem] border border-white/80 p-8 shadow-[0_20px_50px_rgba(0,0,0,0.03)] flex flex-col min-h-[380px] transition-all hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)] overflow-hidden ${isInProgress ? 'ring-2 ring-blue-100/50 z-20' : ''}`}
                            >
                                {isInProgress && (
                                    <div className="absolute top-0 right-0 p-4">
                                        <div className="flex h-3 w-3 relative">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                                        </div>
                                    </div>
                                )}

                                <div className="flex-1">
                                    <div className={`w-14 h-14 rounded-2xl ${styles.light} ${styles.text} flex items-center justify-center mb-8 border border-white shadow-sm transition-transform group-hover:scale-110`}>
                                        {stage.icon}
                                    </div>
                                    
                                    <div className="mb-8">
                                        <h4 className={`text-lg font-black leading-tight mb-2 ${stage.status !== 'Pending' ? 'text-gray-900' : 'text-gray-400'}`}>{stage.label}</h4>
                                        <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">{stage.data.title}</p>
                                    </div>

                                    <div className="space-y-5">
                                        {stage.data.rows && stage.data.rows.map((row, rIdx) => (
                                            <div key={rIdx} className="flex items-center gap-4 group/row">
                                                <div className={`p-2.5 rounded-xl bg-gray-50 transition-colors border border-transparent ${stage.status !== 'Pending' ? 'text-gray-500' : 'text-gray-300'}`}>
                                                    {row.icon}
                                                </div>
                                                <span className={`text-sm font-bold leading-none ${stage.status !== 'Pending' ? 'text-gray-700' : 'text-gray-400'}`}>{row.label}</span>
                                            </div>
                                        ))}

                                        {stage.data.savings && (
                                            <div className="flex flex-col items-center py-8 bg-gradient-to-tr from-amber-50 to-orange-50/50 rounded-[2rem] border border-white shadow-inner mt-2">
                                                <div className="flex items-center gap-1 text-gray-900 font-black mb-1">
                                                    <span className="text-base">₹</span>
                                                    <span className="text-4xl tracking-tighter tabular-nums">{stage.data.savings.replace('₹', '')}</span>
                                                </div>
                                                <p className="text-[10px] text-amber-600 font-black tracking-widest uppercase">{stage.data.note}</p>
                                            </div>
                                        )}

                                        {stage.data.msg && (
                                            <div className="flex items-center gap-4 p-5 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200 mt-2">
                                                <Clock className={`w-6 h-6 shrink-0 ${hasPaidOrder ? 'text-emerald-400' : 'text-gray-300'}`} />
                                                <p className="text-xs text-gray-500 font-bold leading-snug">{stage.data.msg}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className={`mt-8 pt-6 border-t border-gray-100/50 flex items-center justify-between`}>
                                    <span className={`text-[11px] font-black uppercase tracking-widest ${styles.text}`}>{stage.status}</span>
                                    {stage.status === 'Completed' ? (
                                        <CheckCircle className={`w-5 h-5 ${styles.text} opacity-30`} />
                                    ) : (
                                        <Clock className={`w-5 h-5 ${styles.text} opacity-30`} />
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Help Footer Section - Polished Layout */}
                <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] p-8 md:px-12 md:py-10 flex flex-col xl:flex-row items-center justify-between gap-10 border border-white/80 shadow-[0_20px_50px_rgba(0,0,0,0.03)] group/footer">
                    <div className="flex items-center gap-8 xl:min-w-[320px]">
                        <div className="w-16 h-16 bg-blue-50/50 rounded-2xl flex items-center justify-center text-blue-500 border border-white shadow-sm transition-transform group-hover/footer:scale-110">
                            <Headset className="w-8 h-8" />
                        </div>
                        <div>
                            <h4 className="text-xl font-black text-gray-900 leading-tight">Need assistance?</h4>
                            <p className="text-[13px] text-gray-500 font-medium leading-relaxed max-w-[240px]">Talk to your personal advisor for plan upgrades or general queries.</p>
                        </div>
                    </div>

                    <div className="flex flex-1 items-center gap-6 w-full xl:w-auto xl:justify-center xl:px-10 border-x-0 xl:border-x border-gray-100/50 text-center xl:text-left">
                        <div className="flex flex-col xl:items-start items-center">
                            <h5 className="text-lg font-black text-gray-900 mb-1">{profile?.advisor?.full_name || 'Advisor 1'}</h5>
                            <div className="flex flex-wrap items-center justify-center xl:justify-start gap-2">
                                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 rounded-lg border border-emerald-100">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                    <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest whitespace-nowrap">Active Now</span>
                                </div>
                                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Medical Support</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full xl:w-auto xl:min-w-[340px]">
                        <button 
                            onClick={() => window.open(`tel:${profile?.advisor?.phone || '9876543210'}`)}
                            className="flex-1 xl:flex-none flex items-center justify-center gap-3 px-8 py-4 bg-white rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-700 border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95"
                        >
                            <PhoneCall className="w-4 h-4 text-gray-400" />
                            Call Now
                        </button>
                        <button 
                            onClick={() => window.open(`https://wa.me/${profile?.advisor?.phone?.replace(/[^0-9]/g, '') || '919876543210'}`)}
                            className="flex-1 xl:flex-none flex items-center justify-center gap-3 px-8 py-4 bg-[#10B981] rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-[0_15px_30px_rgba(16,185,129,0.25)] hover:shadow-[0_20px_40px_rgba(16,185,129,0.35)] transition-all active:scale-95"
                        >
                            <MessageCircle className="w-4 h-4" />
                            WhatsApp
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumTracker;
