import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Calendar, CreditCard, ChevronRight, Layout, Settings, LogOut, CheckCircle2, Clock, ArrowRight, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [orders, setOrders] = useState([]);
    const [profile, setProfile] = useState(null);
    const [plans, setPlans] = useState([]);
    const [activeTab, setActiveTab] = useState('Overview');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Scroll to top when switching tabs
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [activeTab]);

    const fetchDashboardData = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
            
            // Fetch Dashboard Data
            const response = await fetch(`${API_BASE_URL}/user/dashboard`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            
            if (data.success) {
                setOrders(data.orders);
                setProfile(data.profile);

                // Add safety redirect for incomplete profiles
                if (!data.profile.full_name && data.profile.role !== 'admin') {
                    navigate('/onboarding');
                    return;
                }
            } else {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            // Fetch Available Plans
            const plansRes = await fetch(`${API_BASE_URL}/plans`);
            const plansData = await plansRes.json();
            if (plansData.success) {
                setPlans(plansData.plans);
            }

        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="w-8 h-8 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    // Only show plans that are actually paid for
    const paidOrders = orders.filter(o => o.status === 'PAID');

    return (
        <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-12">
            <div className="container mx-auto px-6 max-w-7xl">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Navigation - Horizontal on Mobile, Sidebar on Desktop */}
                    <aside className="w-full md:w-64">
                        <div className="flex overflow-x-auto pb-4 md:pb-0 md:flex-col gap-2 -mx-6 md:mx-0 px-6 md:px-0 no-scrollbar">
                            <SidebarLink 
                                icon={<Layout className="w-5 h-5" />} 
                                label="Overview" 
                                active={activeTab === 'Overview'} 
                                onClick={() => setActiveTab('Overview')}
                            />
                            <SidebarLink 
                                icon={<Package className="w-5 h-5" />} 
                                label="My Plans" 
                                active={activeTab === 'My Plans'} 
                                onClick={() => setActiveTab('My Plans')}
                            />
                            <SidebarLink 
                                icon={<CreditCard className="w-5 h-5" />} 
                                label="Billing" 
                                active={activeTab === 'Billing'} 
                                onClick={() => setActiveTab('Billing')}
                            />
                            <SidebarLink 
                                icon={<Settings className="w-5 h-5" />} 
                                label="Settings" 
                                active={activeTab === 'Settings'} 
                                onClick={() => setActiveTab('Settings')}
                            />
                            <div className="md:mt-8 min-w-max">
                                <button 
                                    onClick={handleLogout}
                                    className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span>Log Out</span>
                                </button>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 space-y-8">
                        {/* Content Based on Tab */}
                        {activeTab === 'Overview' && (
                            <>
                                {/* Welcome Header */}
                                <header className="mb-2">
                                    <h1 className="text-2xl md:text-3xl font-black text-gray-900 font-heading tracking-tight">
                                        Welcome Back, {profile?.full_name || 'Oxxy Member'}!
                                    </h1>
                                    <p className="text-sm md:text-base text-gray-500 mt-1">Here's what's happening with your Oxxy account today.</p>
                                </header>
                                <StatusPipeline profile={profile} orders={orders} />
                                <ActivePlansSection paidOrders={paidOrders} navigate={navigate} />
                                <PaymentHistorySection orders={orders} paidOrders={paidOrders} />
                            </>
                        )}

                        {activeTab === 'My Plans' && (
                            <div className="space-y-6">
                                <header>
                                    <h1 className="text-2xl font-black text-gray-900">My Subscriptions</h1>
                                    <p className="text-gray-500">View and manage your active healthcare plans.</p>
                                </header>
                                <ActivePlansSection paidOrders={paidOrders} navigate={navigate} />
                            </div>
                        )}

                        {activeTab === 'Billing' && (
                            <div className="space-y-6">
                                <header>
                                    <h1 className="text-2xl font-black text-gray-900">Billing & Invoices</h1>
                                    <p className="text-gray-500">Track your payments and download health card receipts.</p>
                                </header>
                                <PaymentHistorySection orders={orders} paidOrders={paidOrders} />
                            </div>
                        )}

                        {activeTab === 'Settings' && (
                            <div className="space-y-6">
                                <header>
                                    <h1 className="text-2xl font-black text-gray-900">Account Settings</h1>
                                    <p className="text-gray-500">Manage your profile and communication preferences.</p>
                                </header>
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 max-w-2xl">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                                            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-[#10B981] font-bold text-lg uppercase">
                                                {profile?.full_name?.[0] || profile?.email?.[0]}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">{profile?.full_name}</p>
                                                <p className="text-sm text-gray-500">{profile?.email}</p>
                                            </div>
                                        </div>
                                        <div className="pt-4 space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Status</p>
                                                    <p className="font-bold text-gray-900 capitalize">{profile?.lead_status?.replace('_', ' ')}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Phone</p>
                                                    <p className="font-bold text-gray-900">{profile?.phone || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

const ActivePlansSection = ({ paidOrders, navigate }) => (
    <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
            Active Plans
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paidOrders.length > 0 ? (
                paidOrders.map(order => (
                    <PlanCard key={order.id} order={order} />
                ))
            ) : (
                <div className="col-span-2 bg-white p-8 rounded-3xl border border-dashed border-gray-200 text-center">
                    <p className="text-gray-400">No active plans found.</p>
                    <button 
                        onClick={() => navigate('/')}
                        className="text-[#10B981] font-bold mt-2 hover:underline"
                    >
                        Browse Plans
                    </button>
                </div>
            )}
        </div>
    </section>
);

const PaymentHistorySection = ({ orders }) => (
    <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Payment History
        </h2>
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-50">
                {orders.length > 0 ? (
                    orders.map((order, idx) => (
                        <OrderRow key={idx} order={order} />
                    ))
                ) : (
                    <div className="p-12 text-center text-gray-400">
                        No payment history found.
                    </div>
                )}
            </div>
        </div>
    </section>
);

const SidebarLink = ({ icon, label, active = false, onClick }) => (
    <button className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium min-w-max md:w-full ${
        active ? 'bg-white text-[#10B981] shadow-sm' : 'text-gray-500 hover:bg-gray-100'
    }`}>
        {icon}
        {label}
    </button>
);

const PlanCard = ({ order }) => (
    <motion.div 
        whileHover={{ translateY: -4 }}
        className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-start gap-4"
    >
        <div className="p-3 bg-emerald-50 rounded-2xl text-[#10B981]">
            <Package className="w-6 h-6" />
        </div>
        <div className="flex-1">
            <h3 className="font-bold text-gray-900">{order.plans?.title || 'Unknown Plan'}</h3>
            <p className="text-sm text-gray-500 mt-1">
                Started on {new Date(order.created_at).toLocaleDateString()}
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-[#10B981] bg-emerald-50 w-max px-2 py-1 rounded-md uppercase tracking-wider">
                <CheckCircle2 className="w-3 h-3" />
                Active Plan
            </div>
        </div>
        <button className="p-2 text-gray-300 hover:text-gray-400">
            <ChevronRight className="w-5 h-5" />
        </button>
    </motion.div>
);

const OrderRow = ({ order }) => (
    <div className="flex items-center justify-between p-6 hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${order.status === 'PAID' ? 'bg-green-50 text-green-500' : 'bg-yellow-50 text-yellow-500'}`}>
                <CreditCard className="w-5 h-5" />
            </div>
            <div>
                <p className="font-black text-gray-900 text-lg">{order.plans?.title || 'Subscription'}</p>
                <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.created_at).toLocaleDateString()}
                    </p>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <p className="text-[10px] font-mono font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded">
                        ID: {order.id.split('_')[1] || order.id}
                    </p>
                </div>
            </div>
        </div>
        <div className="text-right">
            <p className="font-bold text-gray-900">₹{order.amount.toLocaleString('en-IN')}</p>
            <p className={`text-[10px] font-black uppercase tracking-widest mt-0.5 ${
                order.status === 'PAID' ? 'text-green-500' : 'text-yellow-500'
            }`}>
                {order.status}
            </p>
        </div>
    </div>
);

const StatusPipeline = ({ profile, orders }) => {
    const currentStatus = profile?.lead_status || 'lead';
    const hasPaidOrder = orders.some(o => o.status === 'PAID');
    
    // Final state if paid
    const activeStatus = hasPaidOrder ? 'converted' : currentStatus;

    const stages = [
        { id: 'lead', label: 'Enquiry Received', icon: <Mail className="w-5 h-5" />, description: 'Interest captured.' },
        { 
            id: 'call_scheduled', 
            label: 'Call Scheduled', 
            icon: <Calendar className="w-5 h-5" />, 
            description: profile?.advisor?.full_name ? `Talk with ${profile.advisor.full_name.split(' ')[0]}` : 'Assigning Expert.' 
        },
        { id: 'package_interested', label: 'Package Selected', icon: <Package className="w-5 h-5" />, description: 'Expert recommended.' },
        { id: 'converted', label: 'Plan Activated', icon: <CheckCircle2 className="w-5 h-5" />, description: 'Welcome to Oxxy.' },
    ];

    const getStatusIndex = (status) => {
        const ids = stages.map(s => s.id);
        const idx = ids.indexOf(status);
        return idx === -1 ? 0 : idx;
    };

    const currentIndex = getStatusIndex(activeStatus);
    const progressWidth = (currentIndex / (stages.length - 1)) * 100;

    return (
        <section className="mb-12 relative px-4">
            {/* Progress Line Background */}
            <div className="absolute top-[34px] left-[60px] right-[60px] h-[3px] bg-gray-100 hidden md:block">
                {/* Foreground Progress Line */}
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressWidth}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-[#10B981] shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
                {stages.map((stage, index) => {
                    const isCompleted = index < currentIndex;
                    const isActive = index === currentIndex;
                    
                    return (
                        <motion.div 
                            key={stage.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex flex-col items-center text-center group"
                        >
                            {/* Circle Indicator */}
                            <div className={`w-[70px] h-[70px] rounded-full flex items-center justify-center transition-all duration-500 border-4 ${
                                isCompleted ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' :
                                isActive ? 'bg-white border-[#10B981] text-[#10B981] shadow-xl shadow-emerald-500/10' :
                                'bg-white border-gray-100 text-gray-300'
                            }`}>
                                {isCompleted ? <CheckCircle2 className="w-7 h-7" /> : stage.icon}
                            </div>

                            <div className="mt-4">
                                <h3 className={`font-black text-xs uppercase tracking-widest transition-colors ${
                                    isCompleted || isActive ? 'text-gray-900' : 'text-gray-400'
                                }`}>
                                    {stage.label}
                                </h3>
                                <p className="text-[10px] text-gray-500 mt-1 font-bold leading-tight max-w-[120px] mx-auto">
                                    {stage.description}
                                </p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </section>
    );
};

export default Dashboard;
