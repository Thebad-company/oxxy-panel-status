import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Users, 
    UserPlus, 
    Package, 
    TrendingDown, 
    CheckCircle2, 
    ChevronRight, 
    Search,
    Filter,
    MoreHorizontal,
    Plus,
    LayoutDashboard,
    UserCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
    const [activeTab, setActiveTab] = useState('leads');
    const [stats, setStats] = useState({
        totalLeads: 0,
        totalAdvisors: 0,
        totalPlansAvailable: 0,
        totalActivePlans: 0
    });
    const [leads, setLeads] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [advisors, setAdvisors] = useState([]);
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAdminData = async () => {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));
            
            if (!token || user?.role !== 'admin') {
                navigate('/login');
                return;
            }

            const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
            
            try {
                // Fetch Stats
                const statsRes = await fetch(`${API_BASE_URL}/admin/stats`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const statsData = await statsRes.json();
                if (statsData.success) setStats(statsData.stats);

                // Fetch Leads & Customers
                const leadsRes = await fetch(`${API_BASE_URL}/admin/leads`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const leadsData = await leadsRes.json();
                if (leadsData.success) {
                    setLeads(leadsData.leads);
                    setCustomers(leadsData.customers);
                }

                // Fetch Advisors
                const advisorsRes = await fetch(`${API_BASE_URL}/admin/advisors`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const advisorsData = await advisorsRes.json();
                if (advisorsData.success) setAdvisors(advisorsData.advisors);

                // Fetch Plans
                const plansRes = await fetch(`${API_BASE_URL}/admin/plans`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const plansData = await plansRes.json();
                if (plansData.success) setPlans(plansData.plans);

            } catch (err) {
                console.error('Failed to fetch admin data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, [navigate]);

    const handleCreateTestLead = async () => {
        const token = localStorage.getItem('token');
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
        try {
            await fetch(`${API_BASE_URL}/admin/advisors`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ email: `test_lead_${Date.now()}@example.com`, full_name: 'Test Prospect', role: 'user' })
            });
            // Refresh leads
            const leadsRes = await fetch(`${API_BASE_URL}/admin/leads`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const leadsData = await leadsRes.json();
            if (leadsData.success) setLeads(leadsData.leads);
        } catch (err) {
            console.error('Failed to create test lead:', err);
        }
    };

    const handleCreateTestAdvisor = async () => {
        const token = localStorage.getItem('token');
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
        try {
            await fetch(`${API_BASE_URL}/admin/advisors`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ email: `advisor_${Date.now()}@oxxy.in`, full_name: 'Expert Advisor', phone: '9876543210' })
            });
            // Refresh advisors
            const advisorsRes = await fetch(`${API_BASE_URL}/admin/advisors`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const advisorsData = await advisorsRes.json();
            if (advisorsData.success) setAdvisors(advisorsData.advisors);
        } catch (err) {
            console.error('Failed to create test advisor:', err);
        }
    };

    const handleAssignAdvisor = async (leadEmail, advisorId) => {


        const token = localStorage.getItem('token');
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
        
        try {
            const response = await fetch(`${API_BASE_URL}/admin/assign-advisor`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: leadEmail, advisor_id: advisorId })
            });
            const data = await response.json();
            if (data.success) {
                // Refresh leads
                const leadsRes = await fetch(`${API_BASE_URL}/admin/leads`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const leadsData = await leadsRes.json();
                if (leadsData.success) setLeads(leadsData.leads);
            }
        } catch (err) {
            console.error('Failed to assign advisor:', err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
                <div className="w-12 h-12 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] pt-28 pb-12">
            <div className="container mx-auto px-6 max-w-7xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 text-left">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight font-heading">
                            Admin <span className="text-[#10B981]">Panel</span>
                        </h1>
                        <p className="text-gray-500 mt-1">Manage leads, advisors and active healthcare plans.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <button 
                            onClick={handleCreateTestLead}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
                        >
                            <UserPlus className="w-4 h-4 text-emerald-500" />
                            Create Test Lead
                        </button>
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                            <Filter className="w-4 h-4" />
                            Filters
                        </button>
                        <button 
                            onClick={handleCreateTestAdvisor}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#10B981] rounded-2xl text-sm font-bold text-white hover:bg-[#059669] transition-all shadow-lg shadow-emerald-500/20"
                        >
                            <Plus className="w-4 h-4" />
                            Add Advisor
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <StatCard 
                        icon={<Users className="w-6 h-6 text-blue-500" />} 
                        label="Total Leads" 
                        value={stats.totalLeads} 
                        trend="+12% this week"
                        bgColor="bg-blue-50"
                    />
                    <StatCard 
                        icon={<UserCheck className="w-6 h-6 text-emerald-500" />} 
                        label="Advisors" 
                        value={stats.totalAdvisors} 
                        trend="Active Now"
                        bgColor="bg-emerald-50"
                    />
                    <StatCard 
                        icon={<Package className="w-6 h-6 text-purple-500" />} 
                        label="Available Plans" 
                        value={stats.totalPlansAvailable} 
                        trend="Standard"
                        bgColor="bg-purple-50"
                    />
                    <StatCard 
                        icon={<CheckCircle2 className="w-6 h-6 text-orange-500" />} 
                        label="Plan Activated" 
                        value={stats.totalActivePlans} 
                        trend="Success Rate 85%"
                        bgColor="bg-orange-50"
                    />
                </div>

                {/* Tabs */}
                <div className="bg-white rounded-3xl p-2 shadow-sm border border-gray-100 mb-8 inline-flex gap-2">
                    <TabButton active={activeTab === 'leads'} onClick={() => setActiveTab('leads')} label="Leads" icon={<Users className="w-4 h-4" />} />
                    <TabButton active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} label="Customers" icon={<UserCheck className="w-4 h-4" />} />
                    <TabButton active={activeTab === 'advisors'} onClick={() => setActiveTab('advisors')} label="Advisors" icon={<UserPlus className="w-4 h-4" />} />
                    <TabButton active={activeTab === 'plans'} onClick={() => setActiveTab('plans')} label="Plans" icon={<Package className="w-4 h-4" />} />
                </div>

                {/* Content Area */}
                <motion.div
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="space-y-6"
                >
                    {activeTab === 'leads' && <LeadsList leads={leads} advisors={advisors} handleAssignAdvisor={handleAssignAdvisor} />}
                    {activeTab === 'customers' && <CustomersList customers={customers} />}
                    {activeTab === 'advisors' && <AdvisorsGrid advisors={advisors} />}
                    {activeTab === 'plans' && <PlansGrid plans={plans} />}
                </motion.div>
            </div>
        </div>
    );
};


const StatCard = ({ icon, label, value, trend, bgColor }) => (
    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
        <div className={`w-12 h-12 ${bgColor} rounded-2xl flex items-center justify-center mb-4`}>
            {icon}
        </div>
        <p className="text-gray-500 text-sm font-medium">{label}</p>
        <h3 className="text-3xl font-black text-gray-900 mt-1">{value}</h3>
        <p className="text-emerald-500 text-xs font-bold mt-2 flex items-center gap-1">
            <TrendingDown className="w-3 h-3 rotate-180" />
            {trend}
        </p>
    </div>
);

const TabButton = ({ active, onClick, label, icon }) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl transition-all font-bold text-sm ${
            active ? 'bg-[#10B981] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
        }`}
    >
        {icon}
        {label}
    </button>
);

const LeadsList = ({ leads, advisors, handleAssignAdvisor }) => (

    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden text-left">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Recent Leads</h3>
            <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="Search leads..." 
                    className="pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10B981] w-64"
                />
            </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-gray-50/50">
                    <tr>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">User Details</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Potential Saving</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Joined On</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {leads.map((lead, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/80 transition-colors">
                            <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-[#10B981] font-bold text-xs">
                                        {lead.full_name ? lead.full_name[0] : (lead.email ? lead.email[0].toUpperCase() : 'U')}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{lead.full_name || 'Prospect User'}</p>
                                        <p className="text-xs text-gray-500">{lead.email}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-5">
                                <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold">
                                    {lead.potential_saving}
                                </span>
                            </td>
                            <td className="px-6 py-5 text-sm text-gray-500">
                                {new Date(lead.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-5 text-right flex items-center justify-end gap-3">
                                <div className="flex items-center gap-2">
                                    <select 
                                        className="bg-gray-50 border-none rounded-xl text-xs font-bold text-gray-700 py-1.5 pl-3 pr-8 focus:ring-2 focus:ring-[#10B981] cursor-pointer"
                                        onChange={(e) => handleAssignAdvisor(lead.email, e.target.value)}
                                        defaultValue={lead.assigned_advisor_id || ""}
                                    >
                                        <option value="">Select Advisor</option>
                                        {advisors.map(adv => (
                                            <option key={adv.id} value={adv.id}>{adv.full_name}</option>
                                        ))}
                                    </select>
                                    <button 
                                        onClick={() => handleAssignAdvisor(lead.email, 'recommended')}
                                        className="px-4 py-1.5 bg-emerald-50 text-[#10B981] rounded-xl text-xs font-black hover:bg-emerald-100 transition-colors uppercase tracking-tight"
                                    >
                                        Assign
                                    </button>
                                </div>
                                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                                    <MoreHorizontal className="w-5 h-5 text-gray-400" />
                                </button>
                            </td>


                        </tr>
                    ))}
                </tbody>
            </table>
            {leads.length === 0 && (
                <div className="p-20 text-center text-gray-400">
                    No leads found.
                </div>
            )}
        </div>
    </div>
);

const CustomersList = ({ customers }) => (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50">
            <h3 className="text-lg font-bold text-gray-900">Active Customers</h3>
        </div>
        <div className="overflow-x-auto text-left">
            <table className="w-full text-left">
                <thead className="bg-gray-50/50">
                    <tr>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Customer</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Active Plans</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Revenue</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {customers.map((customer, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/80 transition-colors">
                            <td className="px-6 py-5">
                                <p className="font-bold text-gray-900">{customer.full_name || 'Oxxy Customer'}</p>
                                <p className="text-xs text-gray-500">{customer.email}</p>
                            </td>
                            <td className="px-6 py-5">
                                <div className="flex flex-wrap gap-2">
                                    {customer.active_plans?.map((plan, pIdx) => (
                                        <span key={pIdx} className="px-2 py-0.5 bg-emerald-50 text-[#10B981] rounded-md text-[10px] font-black uppercase">
                                            {plan.plans?.title}
                                        </span>
                                    ))}
                                </div>
                            </td>
                            <td className="px-6 py-5 font-bold text-gray-900">
                                ₹{customer.active_plans?.reduce((acc, p) => acc + p.amount, 0).toLocaleString('en-IN')}
                            </td>
                            <td className="px-6 py-5 text-right">
                                <button className="text-[#10B981] font-bold text-sm hover:underline">View Details</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {customers.length === 0 && (
                <div className="p-20 text-center text-gray-400">
                    No active customers found.
                </div>
            )}
        </div>
    </div>
);

const AdvisorsGrid = ({ advisors }) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {advisors.map((advisor, idx) => (
            <motion.div 
                key={idx}
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden text-left"
            >
                <div className="absolute top-0 right-0 p-4">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-black text-xl">
                        {advisor.full_name ? advisor.full_name[0] : 'A'}
                    </div>
                    <div>
                        <h4 className="font-black text-gray-900 leading-tight">{advisor.full_name || 'Expert Advisor'}</h4>
                        <p className="text-sm text-gray-500">ID: ADV_{advisor.id?.slice(0, 4)}</p>
                    </div>
                </div>
                <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Email</span>
                        <span className="font-medium text-gray-900">{advisor.email}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Phone</span>
                        <span className="font-medium text-gray-900">{advisor.phone || 'N/A'}</span>
                    </div>
                </div>
                <button className="w-full py-3 bg-gray-50 rounded-2xl text-sm font-bold text-gray-900 hover:bg-gray-100 transition-colors">
                    Assign Leads
                </button>
            </motion.div>
        ))}
        <button className="bg-white p-6 rounded-3xl border-2 border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-400 hover:border-[#10B981] hover:text-[#10B981] transition-all group min-h-[200px]">
            <div className="w-12 h-12 rounded-full bg-gray-50 group-hover:bg-emerald-50 flex items-center justify-center mb-3">
                <Plus className="w-6 h-6" />
            </div>
            <span className="font-bold">Add New Advisor</span>
        </button>
    </div>
);

const PlansGrid = ({ plans }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((plan, idx) => (
            <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 text-left">
                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-[#10B981]">
                    <Package className="w-8 h-8" />
                </div>
                <div className="flex-1">
                    <h4 className="font-black text-gray-900">{plan.title}</h4>
                    <p className="text-sm text-gray-500">Price: ₹{plan.price_value}</p>
                </div>
                <div className="text-right">
                    <p className="text-xs font-black text-[#10B981] bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-tighter">Live</p>
                </div>
            </div>
        ))}
    </div>
);

export default Admin;
