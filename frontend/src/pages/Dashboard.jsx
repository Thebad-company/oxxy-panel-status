import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Calendar, CreditCard, ChevronRight, Layout, Settings, LogOut, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
                const response = await fetch(`${API_BASE_URL}/user/dashboard`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const data = await response.json();
                if (data.success) {
                    setOrders(data.orders);
                } else {
                    // If unauthorized, clear token and redirect
                    localStorage.removeItem('token');
                    navigate('/login');
                }
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };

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
                            <SidebarLink icon={<Layout className="w-5 h-5" />} label="Overview" active />
                            <SidebarLink icon={<Package className="w-5 h-5" />} label="My Plans" />
                            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Billing" />
                            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" />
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
                        {/* Welcome Header */}
                        <header className="mb-2">
                            <h1 className="text-2xl md:text-3xl font-black text-gray-900 font-heading tracking-tight">
                                Welcome Back, {JSON.parse(localStorage.getItem('user'))?.full_name || 'Oxxy Member'}!
                            </h1>
                            <p className="text-sm md:text-base text-gray-500 mt-1">Here's what's happening with your Oxxy account today.</p>
                        </header>

                        {/* Active Plans Grid */}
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

                        {/* Order History */}
                        <section>
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <Clock className="w-5 h-5 text-blue-500" />
                                Payment History
                            </h2>
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                                {paidOrders.length > 0 ? (
                                    <div className="divide-y divide-gray-50">
                                        {paidOrders.map(order => (
                                            <OrderRow key={order.id} order={order} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-12 text-center text-gray-400">
                                        No successful payments found.
                                    </div>
                                )}
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </div>
    );
};

const SidebarLink = ({ icon, label, active = false }) => (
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

export default Dashboard;
