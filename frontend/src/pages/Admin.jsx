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
    UserCheck,
    History,
    Clock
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
    const [archive, setArchive] = useState([]);
    const [advisors, setAdvisors] = useState([]);
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Modal States
    const [showAddAdvisorModal, setShowAddAdvisorModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [viewingAdvisorLeads, setViewingAdvisorLeads] = useState(null);
    const [newAdvisor, setNewAdvisor] = useState({
        full_name: '',
        email: '',
        phone: '',
        expertise: 'General Healthcare'
    });


    const navigate = useNavigate();

    // Scroll to top when switching tabs
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [activeTab]);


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
                    setArchive(leadsData.archive || []);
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

    const handleAddAdvisor = async (e) => {
        if (e) e.preventDefault();
        const token = localStorage.getItem('token');
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
        
        try {
            const response = await fetch(`${API_BASE_URL}/admin/advisors`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify(newAdvisor)
            });
            const data = await response.json();
            if (data.success) {
                setShowAddAdvisorModal(false);
                setNewAdvisor({ full_name: '', email: '', phone: '', expertise: 'General Healthcare' });
                // Refresh advisors
                const advisorsRes = await fetch(`${API_BASE_URL}/admin/advisors`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const advisorsData = await advisorsRes.json();
                if (advisorsData.success) setAdvisors(advisorsData.advisors);
            }
        } catch (err) {
            console.error('Failed to add advisor:', err);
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

            // After assigning, also update status to call_scheduled
            if (advisorId) {
                await fetch(`${API_BASE_URL}/admin/update-lead-status`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: leadEmail, lead_status: 'call_scheduled' })
                });
            }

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

    const handleUpdateLeadStatus = async (email, lead_status) => {
        const token = localStorage.getItem('token');
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api/v1';
        
        try {
            const response = await fetch(`${API_BASE_URL}/admin/update-lead-status`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, lead_status })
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
            console.error('Failed to update lead status:', err);
        }
    };

    const handleViewDetails = (customer) => {

        setSelectedCustomer(customer);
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
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 text-left">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight font-heading">
                            Admin <span className="text-[#10B981]">Panel</span>
                        </h1>
                        <p className="text-gray-500 mt-1 max-w-md">Manage leads, advisors and active healthcare plans from one place.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <button 
                            onClick={() => setShowAddAdvisorModal(true)}
                            className="flex items-center justify-center gap-2 px-6 py-3 bg-[#10B981] rounded-2xl text-sm font-bold text-white hover:bg-[#059669] transition-all shadow-lg shadow-emerald-500/20 w-full sm:w-auto"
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
                <div className="flex overflow-x-auto pb-2 mb-8 -mx-6 md:mx-0 px-6 md:px-0 no-scrollbar">
                    <div className="bg-white rounded-3xl p-1.5 shadow-sm border border-gray-100 flex gap-1 min-w-max">
                        <TabButton active={activeTab === 'leads'} onClick={() => setActiveTab('leads')} label="Leads" icon={<Users className="w-4 h-4" />} />
                        <TabButton active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} label="Customers" icon={<UserCheck className="w-4 h-4" />} />
                        <TabButton active={activeTab === 'advisors'} onClick={() => setActiveTab('advisors')} label="Advisors" icon={<UserPlus className="w-4 h-4" />} />
                        <TabButton active={activeTab === 'plans'} onClick={() => setActiveTab('plans')} label="Plans" icon={<Package className="w-4 h-4" />} />
                        <TabButton active={activeTab === 'archive'} onClick={() => setActiveTab('archive')} label="Archive" icon={<History className="w-4 h-4" />} />
                    </div>
                </div>

                {/* Content Area */}
                <motion.div
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="space-y-6"
                >
                    {activeTab === 'leads' && (
                        <LeadsList 
                            leads={leads} 
                            advisors={advisors} 
                            handleAssignAdvisor={handleAssignAdvisor} 
                            handleUpdateLeadStatus={handleUpdateLeadStatus}
                        />
                    )}
                    {activeTab === 'customers' && <CustomersList customers={customers} onViewDetails={handleViewDetails} />}
                    {activeTab === 'archive' && <ArchiveList archive={archive} />}
                    {activeTab === 'advisors' && (
                        <AdvisorsGrid 
                            advisors={advisors} 
                            onAdd={() => setShowAddAdvisorModal(true)} 
                            onViewLeads={(adv) => setViewingAdvisorLeads(adv)}
                        />
                    )}
                    {activeTab === 'plans' && <PlansGrid plans={plans} />}
                </motion.div>
            </div>

            {/* Modals */}
            <AnimatePresence>
                {/* ... existing modals ... */}
                {viewingAdvisorLeads && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
                        >
                            <div className="p-6 md:p-10">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="text-left">
                                        <h3 className="text-xl md:text-2xl font-black text-gray-900">Leads for {viewingAdvisorLeads.full_name}</h3>
                                        <p className="text-sm text-gray-500 font-medium">Tracking conversion progress</p>
                                    </div>
                                    <button 
                                        onClick={() => setViewingAdvisorLeads(null)}
                                        className="p-3 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all"
                                    >
                                        <Plus className="w-6 h-6 rotate-45 text-gray-400" />
                                    </button>
                                </div>

                                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                    {leads.filter(l => l.assigned_advisor_id === viewingAdvisorLeads.id).length > 0 ? (
                                        leads.filter(l => l.assigned_advisor_id === viewingAdvisorLeads.id).map((lead, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-5 border border-gray-100 rounded-2xl hover:border-[#10B981] transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 font-bold">
                                                        {lead.email[0].toUpperCase()}
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="font-bold text-gray-900">{lead.email}</p>
                                                        <p className="text-xs text-[#10B981] font-bold uppercase tracking-widest">Active Lead</p>
                                                    </div>
                                                </div>
                                                <button className="px-4 py-2 bg-emerald-50 text-[#10B981] font-bold text-xs rounded-xl hover:bg-emerald-100 transition-colors">
                                                    Contact
                                                </button>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-12 text-center">
                                            <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-4 text-gray-300">
                                                <Users className="w-8 h-8" />
                                            </div>
                                            <p className="text-gray-400 font-bold italic">No leads assigned to this advisor yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
                {showAddAdvisorModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
                        >
                            <div className="px-10 py-10">
                                <h3 className="text-2xl font-black text-gray-900 mb-2 text-left">Add New Advisor</h3>
                                <p className="text-gray-500 mb-8 font-medium text-left">Create a new healthcare expert profile.</p>

                                <form onSubmit={handleAddAdvisor} className="space-y-5">
                                    <div className="space-y-1.5 text-left">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                        <input 
                                            required
                                            value={newAdvisor.full_name}
                                            onChange={(e) => setNewAdvisor({...newAdvisor, full_name: e.target.value})}
                                            type="text" 
                                            className="w-full bg-gray-50 border-none rounded-2xl py-3.5 px-5 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 font-bold placeholder:text-gray-300 transition-all"
                                            placeholder="Amit Kumar"
                                        />
                                    </div>
                                    <div className="space-y-1.5 text-left">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                        <input 
                                            required
                                            value={newAdvisor.email}
                                            onChange={(e) => setNewAdvisor({...newAdvisor, email: e.target.value})}
                                            type="email" 
                                            className="w-full bg-gray-50 border-none rounded-2xl py-3.5 px-5 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 font-bold placeholder:text-gray-300 transition-all"
                                            placeholder="amit@oxxy.in"
                                        />
                                    </div>
                                    <div className="space-y-1.5 text-left">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                                        <input 
                                            required
                                            value={newAdvisor.phone}
                                            onChange={(e) => setNewAdvisor({...newAdvisor, phone: e.target.value})}
                                            type="tel" 
                                            className="w-full bg-gray-50 border-none rounded-2xl py-3.5 px-5 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 font-bold placeholder:text-gray-300 transition-all"
                                            placeholder="9876543210"
                                        />
                                    </div>

                                    <div className="flex gap-4 pt-6">
                                        <button 
                                            type="button"
                                            onClick={() => setShowAddAdvisorModal(false)}
                                            className="flex-1 py-4 bg-gray-50 text-gray-500 rounded-2xl font-bold hover:bg-gray-100 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            type="submit"
                                            className="flex-[1.5] py-4 bg-[#10B981] text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
                                        >
                                            Create Advisor Profile
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}

                {selectedCustomer && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
                        >
                            <div className="p-10">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-[#10B981] font-black text-2xl">
                                            {selectedCustomer.full_name ? selectedCustomer.full_name[0] : 'U'}
                                        </div>
                                        <div className="text-left">
                                            <h3 className="text-2xl font-black text-gray-900">{selectedCustomer.full_name || 'Oxxy User'}</h3>
                                            <p className="text-gray-500 font-medium">{selectedCustomer.email}</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => setSelectedCustomer(null)}
                                        className="p-3 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all"
                                    >
                                        <Plus className="w-6 h-6 rotate-45 text-gray-400" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-6 mb-10">
                                    <div className="p-5 bg-gray-50 rounded-3xl text-left">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Phone Number</p>
                                        <p className="font-black text-gray-900">{selectedCustomer.phone || 'Not provided'}</p>
                                    </div>
                                    <div className="p-5 bg-gray-50 rounded-3xl text-left">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Spent</p>
                                        <p className="font-black text-[#10B981]">₹{selectedCustomer.active_plans?.reduce((acc, p) => acc + p.amount, 0).toLocaleString('en-IN')}</p>
                                    </div>
                                </div>

                                <h4 className="text-lg font-black text-gray-900 mb-4 text-left">Order History</h4>
                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {selectedCustomer.active_plans?.map((order, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl hover:border-emerald-200 transition-all">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500">
                                                    <Package className="w-5 h-5" />
                                                </div>
                                                <div className="text-left">
                                                    <p className="font-bold text-gray-900">{order.plans?.title}</p>
                                                    <p className="text-xs text-gray-400 font-bold">{new Date(order.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="text-right text-left">
                                                <p className="font-black text-gray-900">₹{order.amount}</p>
                                                <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">Successful</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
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
        className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all font-bold text-sm whitespace-nowrap ${
            active ? 'bg-[#10B981] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
        }`}
    >
        {icon}
                                        {label}
    </button>
);

const LeadsList = ({ leads, advisors, handleAssignAdvisor, handleUpdateLeadStatus }) => (
    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden text-left">
        <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-lg font-bold text-gray-900">Recent Leads</h3>
            <div className="relative w-full sm:w-auto">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="Search leads..." 
                    className="pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10B981] w-full sm:w-64"
                />
            </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
                <thead className="bg-gray-50/50">
                    <tr>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">User Details</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Potential Saving</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Joined On</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {leads.filter(l => l.lead_status !== 'converted' && l.lead_status !== 'closed').map((lead, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/80 transition-colors">
                            <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-[#10B981] font-bold text-xs">
                                        {lead.full_name ? lead.full_name[0] : (lead.email ? lead.email[0].toUpperCase() : 'U')}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{lead.full_name || 'Prospect User'}</p>
                                        <div className="flex items-center gap-2">
                                            <p className="text-xs text-gray-500">{lead.email}</p>
                                            {lead.plans?.title && (
                                                <span className="px-1.5 py-0.5 bg-emerald-50 text-[#10B981] rounded text-[9px] font-black uppercase tracking-tighter">
                                                    Interested: {lead.plans.title}
                                                </span>
                                            )}
                                            {lead.source && lead.source !== 'direct' && (
                                                <span className="px-1.5 py-0.5 bg-blue-50 text-blue-500 rounded text-[9px] font-black uppercase tracking-tighter">
                                                    {lead.source}
                                                </span>
                                            )}
                                        </div>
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
                                        <option value="">Advisor</option>
                                        {advisors.map(adv => (
                                            <option key={adv.id} value={adv.id}>{adv.full_name}</option>
                                        ))}
                                    </select>
                                    <select 
                                        className="bg-emerald-50 border-none rounded-xl text-[10px] font-black text-[#10B981] py-1.5 pl-3 pr-8 focus:ring-2 focus:ring-[#10B981] cursor-pointer uppercase tracking-tight"
                                        onChange={(e) => handleUpdateLeadStatus(lead.email, e.target.value)}
                                        value={lead.lead_status || 'lead'}
                                    >
                                        <option value="lead">Enquiry Received</option>
                                        <option value="call_scheduled">Call Scheduled</option>
                                        <option value="package_interested">Package Selected</option>
                                        <option value="converted">Plan Activated (Convert)</option>
                                    </select>
                                    {lead.lead_status === 'call_scheduled' && (
                                        <button 
                                            onClick={() => handleUpdateLeadStatus(lead.email, 'package_interested')}
                                            className="px-3 py-1.5 bg-emerald-500 text-white rounded-xl text-[10px] font-black hover:bg-emerald-600 transition-colors uppercase tracking-tight flex items-center gap-1.5 whitespace-nowrap shadow-lg shadow-emerald-500/20"
                                        >
                                            <Package className="w-3.5 h-3.5" />
                                            Confirm Package
                                        </button>
                                    )}
                                    <button 
                                        onClick={() => handleUpdateLeadStatus(lead.email, 'closed')}
                                        className="px-4 py-1.5 bg-gray-50 text-gray-400 rounded-xl text-[10px] font-black hover:bg-gray-100 transition-colors uppercase tracking-tight whitespace-nowrap"
                                    >
                                        Close
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const CustomersList = ({ customers, onViewDetails }) => (
    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50">
            <h3 className="text-lg font-bold text-gray-900">Active Customers</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">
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
                                <button 
                                    onClick={() => onViewDetails(customer)}
                                    className="text-[#10B981] font-bold text-sm hover:underline"
                                >
                                    View Details
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const AdvisorsGrid = ({ advisors, onAdd, onViewLeads }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {advisors.map((advisor, idx) => (
            <motion.div 
                key={idx}
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden text-left group"
            >
                <div className="absolute top-0 right-0 p-4">
                    <div className="w-8 h-8 bg-emerald-50 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    </div>
                </div>
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-blue-100/50 rounded-2xl flex items-center justify-center text-blue-600 font-black text-xl">
                        {advisor.full_name ? advisor.full_name[0] : 'A'}
                    </div>
                    <div>
                        <h4 className="font-black text-gray-900 leading-tight group-hover:text-[#10B981] transition-colors">{advisor.full_name || 'Expert Advisor'}</h4>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-tighter">Advisor Profile</p>
                    </div>
                </div>
                <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400 font-medium">Contact</span>
                        <span className="font-bold text-gray-700">{advisor.email}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400 font-medium">Expertise</span>
                        <span className="font-bold text-[#10B981]">{advisor.expertise || 'Healthcare'}</span>
                    </div>
                </div>
                <button 
                    onClick={() => onViewLeads(advisor)}
                    className="w-full py-4 bg-gray-50 rounded-2xl text-sm font-bold text-gray-900 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                >
                    <Users className="w-4 h-4" />
                    View Assigned Leads
                </button>
            </motion.div>
        ))}
        <button 
            onClick={onAdd}
            className="bg-white p-6 rounded-[2.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-400 hover:border-[#10B981] hover:text-[#10B981] transition-all group min-h-[300px]"
        >
            <div className="w-16 h-16 rounded-3xl bg-gray-50 group-hover:bg-emerald-50 flex items-center justify-center mb-4 transition-all group-hover:scale-110">
                <Plus className="w-8 h-8" />
            </div>
            <span className="font-black text-lg tracking-tight">Add New Advisor</span>
            <p className="text-sm font-medium mt-1 text-gray-300">Expand your expert panel</p>
        </button>
    </div>
);


const PlansGrid = ({ plans }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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

const ArchiveList = ({ archive }) => (
    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden text-left">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Lead Archive</h3>
            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                {archive.length} Resolved Cases
            </span>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
                <thead className="bg-gray-50/50">
                    <tr>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Lead Details</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Outcome</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Responsible Advisor</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Closed On</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {archive.length > 0 ? archive.map((lead, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${lead.lead_status === 'converted' ? 'bg-emerald-50 text-emerald-500' : 'bg-gray-100 text-gray-400'}`}>
                                        {lead.email[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{lead.email}</p>
                                        <p className="text-xs text-gray-400">{lead.full_name || 'Prospect User'}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-5">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                    lead.lead_status === 'converted' 
                                        ? 'bg-emerald-50 text-emerald-500' 
                                        : 'bg-gray-50 text-gray-400'
                                }`}>
                                    {lead.lead_status || 'Closed'}
                                </span>
                            </td>
                            <td className="px-6 py-5">
                                <p className="text-sm font-bold text-gray-700">
                                    {lead.advisors?.full_name || 'Unassigned'}
                                </p>
                            </td>
                            <td className="px-6 py-5 text-right text-sm text-gray-400 font-medium">
                                {new Date(lead.updated_at).toLocaleDateString()}
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="4" className="py-20 text-center">
                                <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-4 text-gray-200">
                                    <History className="w-8 h-8" />
                                </div>
                                <p className="text-gray-400 font-bold">No archived leads yet.</p>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);

export default Admin;
