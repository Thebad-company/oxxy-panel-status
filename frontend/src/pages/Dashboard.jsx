import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Package, 
    Calendar, 
    CreditCard, 
    ChevronRight, 
    Layout, 
    Settings, 
    LogOut, 
    CheckCircle2, 
    Clock, 
    ArrowRight, 
    Mail,
    Menu,
    ChevronLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import PremiumTracker from '../components/PremiumTracker';

const Dashboard = () => {
    const [orders, setOrders] = useState([]);
    const [profile, setProfile] = useState(null);
    const [plans, setPlans] = useState([]);
    const [activeTab, setActiveTab] = useState('Overview');
    const [loading, setLoading] = useState(true);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
        const saved = localStorage.getItem('sidebar_collapsed');
        return saved === null ? true : saved === 'true';
    });
    
    const navigate = useNavigate();

    // Persist sidebar state
    useEffect(() => {
        localStorage.setItem('sidebar_collapsed', isSidebarCollapsed);
    }, [isSidebarCollapsed]);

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
            <div className={`container mx-auto px-6 ${isSidebarCollapsed ? 'max-w-[95%]' : 'max-w-7xl'} transition-all duration-500`}>
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Navigation - Sidebar on Desktop */}
                    <motion.aside 
                        animate={{ width: isSidebarCollapsed ? 80 : 256 }}
                        className="hidden md:block relative shrink-0"
                    >
                        <div className="sticky top-32 flex flex-col gap-2 p-2 bg-white/50 backdrop-blur-xl rounded-[2rem] border border-white shadow-[0_10px_30px_rgba(0,0,0,0.03)] h-max overflow-hidden">
                            {/* Toggle Button */}
                            <button 
                                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                                className="flex items-center justify-center p-3 mb-4 hover:bg-gray-100 rounded-2xl transition-colors text-gray-400 hover:text-gray-900"
                            >
                                {isSidebarCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                            </button>

                            <SidebarLink 
                                icon={<Layout className="w-5 h-5" />} 
                                label="Overview" 
                                active={activeTab === 'Overview'} 
                                isCollapsed={isSidebarCollapsed}
                                onClick={() => setActiveTab('Overview')}
                            />
                            <SidebarLink 
                                icon={<Package className="w-5 h-5" />} 
                                label="My Plans" 
                                active={activeTab === 'My Plans'} 
                                isCollapsed={isSidebarCollapsed}
                                onClick={() => setActiveTab('My Plans')}
                            />
                            <SidebarLink 
                                icon={<CreditCard className="w-5 h-5" />} 
                                label="Billing" 
                                active={activeTab === 'Billing'} 
                                isCollapsed={isSidebarCollapsed}
                                onClick={() => setActiveTab('Billing')}
                            />
                            <SidebarLink 
                                icon={<Settings className="w-5 h-5" />} 
                                label="Settings" 
                                active={activeTab === 'Settings'} 
                                isCollapsed={isSidebarCollapsed}
                                onClick={() => setActiveTab('Settings')}
                            />
                            
                            <div className="mt-8 pt-4 border-t border-gray-100/50">
                                <button 
                                    onClick={handleLogout}
                                    className={`flex items-center gap-3 p-4 text-red-500 hover:bg-red-50 rounded-2xl transition-all font-bold w-full ${isSidebarCollapsed ? 'justify-center' : ''}`}
                                >
                                    <LogOut className="w-5 h-5" />
                                    {!isSidebarCollapsed && <span>Log Out</span>}
                                </button>
                            </div>
                        </div>
                    </motion.aside>

                    {/* Mobile Navigation - Horizontal */}
                    <aside className="md:hidden w-full overflow-x-auto no-scrollbar pb-4">
                        <div className="flex gap-2 min-w-max">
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
                            <button onClick={handleLogout} className="p-3 text-red-500 bg-white rounded-xl">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 space-y-10 text-left min-w-0">
                        {/* Content Based on Tab */}
                        {activeTab === 'Overview' && (
                            <>
                                {/* Welcome Header */}
                                <header>
                                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 font-heading tracking-tight">
                                        Welcome Back, {profile?.full_name?.split(' ')[0] || 'Oxxy Member'}!
                                    </h1>
                                    <p className="text-sm md:text-base text-gray-500 mt-1 font-medium">Here's what's happening with your Oxxy account today.</p>
                                </header>
                                <PremiumTracker profile={profile} orders={orders} plans={plans} />
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <ActivePlansSection paidOrders={paidOrders} navigate={navigate} />
                                    <PaymentHistorySection orders={orders} />
                                </div>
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
                                <PaymentHistorySection orders={orders} />
                            </div>
                        )}

                        {activeTab === 'Settings' && (
                            <div className="space-y-6">
                                <header>
                                    <h1 className="text-2xl font-black text-gray-900">Account Settings</h1>
                                    <p className="text-gray-500">Manage your profile and communication preferences.</p>
                                </header>
                                <div className="bg-white/50 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white shadow-sm max-w-2xl">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 p-5 bg-white/80 rounded-3xl border border-gray-50">
                                            <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center text-[#10B981] font-black text-xl uppercase border-2 border-white shadow-sm">
                                                {profile?.full_name?.[0] || profile?.email?.[0]}
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-900 text-lg">{profile?.full_name}</p>
                                                <p className="text-sm font-medium text-gray-500">{profile?.email}</p>
                                            </div>
                                        </div>
                                        <div className="pt-6 grid grid-cols-2 gap-6 px-2">
                                            <div>
                                                <p className="text-[11px] uppercase font-black text-gray-400 tracking-widest mb-1.5">Lead Status</p>
                                                <div className="inline-flex px-3 py-1 bg-emerald-50 text-[#10B981] rounded-full text-[10px] font-black uppercase tracking-tight">
                                                    {profile?.lead_status?.replace('_', ' ')}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[11px] uppercase font-black text-gray-400 tracking-widest mb-1.5">Registered Phone</p>
                                                <p className="font-black text-gray-900">{profile?.phone || 'N/A'}</p>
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
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-xl text-[#10B981]">
                    <CheckCircle2 className="w-5 h-5" />
                </div>
                Active Plans
            </h2>
            <span className="text-xs font-bold text-gray-400">{paidOrders.length} active</span>
        </div>
        <div className="grid grid-cols-1 gap-4">
            {paidOrders.length > 0 ? (
                paidOrders.map(order => (
                    <PlanCard key={order.id} order={order} />
                ))
            ) : (
                <div className="bg-white/50 backdrop-blur-sm p-12 rounded-[2.5rem] border border-dashed border-gray-200 text-center">
                    <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-4 text-gray-300">
                        <Package className="w-8 h-8" />
                    </div>
                    <p className="text-gray-400 font-bold mb-4">No active plans found.</p>
                    <button 
                        onClick={() => navigate('/')}
                        className="px-6 py-3 bg-[#10B981] text-white rounded-2xl font-black text-sm shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all"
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
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl text-blue-500">
                    <Clock className="w-5 h-5" />
                </div>
                Payment History
            </h2>
            <button className="text-[10px] font-black uppercase text-blue-600 tracking-widest hover:underline">View All</button>
        </div>
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-50 overflow-hidden">
            <div className="divide-y divide-gray-50">
                {orders.length > 0 ? (
                    orders.slice(0, 5).map((order, idx) => (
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

const SidebarLink = ({ icon, label, active = false, isCollapsed = false, onClick }) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-4 p-4 rounded-2xl transition-all font-black text-sm relative group ${
        active 
            ? 'bg-white text-[#10B981] shadow-[0_10px_20px_rgba(0,0,0,0.03)]' 
            : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
    } ${isCollapsed ? 'justify-center' : ''}`}
    >
        {active && <motion.div layoutId="sidebar-active" className="absolute left-0 w-1 h-6 bg-[#10B981] rounded-full" />}
        <div className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
            {icon}
        </div>
        {!isCollapsed && <span className="whitespace-nowrap">{label}</span>}
        {isCollapsed && (
            <div className="absolute left-full ml-4 px-3 py-1.5 bg-gray-900 text-white text-[10px] font-black rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap">
                {label}
            </div>
        )}
    </button>
);

const PlanCard = ({ order }) => (
    <motion.div 
        whileHover={{ translateY: -4 }}
        className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl border border-gray-50 shadow-sm flex items-start gap-5 group"
    >
        <div className="p-4 bg-emerald-50 rounded-2xl text-[#10B981] border border-white shadow-sm transition-transform group-hover:scale-110">
            <Package className="w-6 h-6" />
        </div>
        <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
                <h3 className="font-black text-gray-900 text-lg leading-none">{order.plans?.title || 'Unknown Plan'}</h3>
                <span className="px-2 py-0.5 bg-emerald-50 text-[#10B981] rounded text-[9px] font-black uppercase tracking-widest border border-emerald-100">Active</span>
            </div>
            <p className="text-xs text-gray-400 font-bold">
                Started on {new Date(order.created_at).toLocaleDateString()}
            </p>
            <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-tight">
                    <CreditCard className="w-3.5 h-3.5" />
                    Billed ₹{order.amount.toLocaleString('en-IN')}
                </div>
                <button className="text-[10px] font-black text-blue-600 hover:underline flex items-center gap-1">
                    Manage <ArrowRight className="w-3 h-3" />
                </button>
            </div>
        </div>
    </motion.div>
);

const OrderRow = ({ order }) => (
    <div className="flex items-center justify-between p-5 hover:bg-gray-50 transition-colors group">
        <div className="flex items-center gap-5">
            <div className={`p-3 rounded-2xl border-2 border-white shadow-sm transition-transform group-hover:scale-110 ${order.status === 'PAID' ? 'bg-emerald-50 text-[#10B981]' : 'bg-amber-50 text-amber-500'}`}>
                <CreditCard className="w-5 h-5" />
            </div>
            <div>
                <p className="font-black text-gray-900 text-base mb-1">{order.plans?.title || 'Subscription'}</p>
                <div className="flex items-center gap-3">
                    <p className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.created_at).toLocaleDateString()}
                    </p>
                    <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                    <p className="text-[10px] font-mono font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded leading-none">
                        #{order.id.split('_')[1] || order.id.slice(0, 8)}
                    </p>
                </div>
            </div>
        </div>
        <div className="text-right">
            <p className="font-black text-gray-900 text-lg tabular-nums">₹{order.amount.toLocaleString('en-IN')}</p>
            <p className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${
                order.status === 'PAID' ? 'text-emerald-500' : 'text-amber-500'
            }`}>
                {order.status}
            </p>
        </div>
    </div>
);

export default Dashboard;
