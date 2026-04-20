const { supabase } = require('../../../config/supabase');

/**
 * Fetch Admin Stats: Total Leads, Total Advisors, Total Active Plans
 */
exports.getDashboardStats = async (req, res) => {
  try {
    if (!supabase) return res.status(500).json({ error: 'DB not connected' });

    // 1. Total Leads (Users who haven't purchased any PAID plan)
    // For simplicity, we'll fetch all users and then filter or do a sub-query if possible
    // In Supabase/PostgREST, we can use not.in with a subselect or simpler:
    const { data: users, error: userError } = await supabase.from('users').select('email');
    const { data: paidOrders, error: orderError } = await supabase.from('orders').select('user_email').eq('status', 'PAID');

    if (userError || orderError) throw (userError || orderError);

    const paidEmails = new Set(paidOrders.map(o => o.user_email));
    const leads = users.filter(u => !paidEmails.has(u.email));

    // 2. Active Plans (Orders with status PAID)
    const activePlansCount = paidOrders.length;

    // 3. Total Plans Available
    const { count: plansCount } = await supabase.from('plans').select('*', { count: 'exact', head: true });

    // 4. Advisors (Users with role 'advisor')
    const { count: advisorCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'advisor');

    res.json({
      success: true,
      stats: {
        totalLeads: leads.length,
        totalAdvisors: advisorCount || 0,
        totalPlansAvailable: plansCount || 0,
        totalActivePlans: activePlansCount
      }
    });
  } catch (err) {
    console.error('[Admin Stats Error]', err.message);
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};

/**
 * Fetch Leads: Users who are logged in but haven't purchased yet
 */
exports.getLeads = async (req, res) => {
  try {
    if (!supabase) return res.status(500).json({ error: 'DB not connected' });

    // 1. Fetch all users
    const { data: users, error: userError } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    // 2. Fetch all plans to map interested ones
    const { data: allPlans } = await supabase.from('plans').select('*');
    const plansMap = new Map(allPlans?.map(p => [p.id, p]));

    // 3. Fetch all PAID orders
    const { data: paidOrders, error: orderError } = await supabase
      .from('orders')
      .select('user_email, plan_id, amount, created_at')
      .eq('status', 'PAID');

    if (userError || orderError) throw (userError || orderError);

    // Map plans to users manually
    users.forEach(u => {
        if (u.interested_plan_id) u.plans = plansMap.get(u.interested_plan_id);
    });

    const paidOrdersMap = new Map();
    paidOrders.forEach(o => {
      if (!paidOrdersMap.has(o.user_email)) paidOrdersMap.set(o.user_email, []);
      paidOrdersMap.get(o.user_email).push(o);
    });

    // 1. Leads: No PAID orders AND lead_status is one of the active lead states
    const activeLeadStatuses = ['lead', 'call_scheduled', 'package_interested'];
    const leads = users.filter(u => {
      const isLead = !paidOrdersMap.has(u.email);
      const hasActiveStatus = activeLeadStatuses.includes(u.lead_status) || !u.lead_status;
      return isLead && hasActiveStatus;
    }).map(u => ({
      ...u,
      status: 'LEAD',
      potential_saving: '₹40,000 - ₹1,40,000'
    }));

    // 2. Customers: Anyone with a PAID order
    const customers = users.filter(u => paidOrdersMap.has(u.email)).map(u => ({
      ...u,
      status: 'CUSTOMER',
      active_plans: paidOrdersMap.get(u.email) || []
    }));

    // 3. Archive: Manually converted or closed leads
    const archive = users.filter(u => u.lead_status === 'converted' || u.lead_status === 'closed').map(u => ({
      ...u,
      // Find advisor name for comparison
      assigned_advisor: users.find(adv => adv.id === u.assigned_advisor_id)
    }));

    res.json({ success: true, leads, customers, archive });
  } catch (err) {
    console.error('[Admin Leads Error]', err.message);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
};

/**
 * Advisors
 */
exports.getAdvisors = async (req, res) => {
  try {
    const { data: advisors, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'advisor');
    
    if (error) throw error;
    res.json({ success: true, advisors });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch advisors' });
  }
};

exports.createAdvisor = async (req, res) => {
    try {
        const { email, full_name, phone } = req.body;
        const { data, error } = await supabase
            .from('users')
            .upsert({ email, full_name, phone, role: 'advisor' })
            .select()
            .single();
        
        if (error) throw error;
        res.json({ success: true, advisor: data });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create advisor' });
    }
};

/**
 * Plans
 */
exports.getPlans = async (req, res) => {
    try {
        const { data: plans, error } = await supabase
            .from('plans')
            .select('*');
        
        if (error) throw error;
        res.json({ success: true, plans });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch plans' });
    }
};

/**
 * Assign Advisor to Lead
 */
exports.assignAdvisor = async (req, res) => {
    try {
        const { email, advisor_id } = req.body;
        
        // Update the user record with the assigned advisor
        const { error } = await supabase
            .from('users')
            .update({ assigned_advisor_id: advisor_id === 'recommended' ? null : advisor_id })
            .eq('email', email);
        
        if (error) throw error;
        res.json({ success: true, message: 'Advisor assigned successfully' });
    } catch (err) {
        console.error('[Assign Advisor Error]', err.message);
        res.status(500).json({ error: 'Failed to assign advisor' });
    }
};

/**
 * Update Lead Status (active, converted, closed)
 */
exports.updateLeadStatus = async (req, res) => {
    try {
        const { email, lead_status } = req.body;
        
        const { error } = await supabase
            .from('users')
            .update({ lead_status })
            .eq('email', email);
        
        if (error) throw error;
        res.json({ success: true, message: `Lead marked as ${lead_status}` });
    } catch (err) {
        console.error('[Update Lead Status Error]', err.message);
        res.status(500).json({ error: 'Failed to update lead status' });
    }
};
