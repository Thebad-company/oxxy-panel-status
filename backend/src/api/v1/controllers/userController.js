const { supabase } = require('../../../config/supabase');

/**
 * Fetch dashboard data: orders and active plans for the logged-in user
 */
exports.getDashboardData = async (req, res) => {
  try {
    const email = req.user.email;
    if (!supabase) return res.status(500).json({ error: 'DB not connected' });

    // 1. Fetch all orders for this user, including plan details
    const { data: orders, error } = await supabase
      .from('orders')
      .select(`
        *,
        plans (*)
      `)
      .eq('user_email', email)
      .order('created_at', { ascending: false });

    // 2. Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || profileError) throw (error || profileError);

    // 3. Manually fetch advisor if assigned (safer than relationship joins)
    if (profile.assigned_advisor_id) {
        const { data: advisor } = await supabase
            .from('users')
            .select('full_name, email, phone')
            .eq('id', profile.assigned_advisor_id)
            .single();
        profile.advisor = advisor;
    }

    res.json({ success: true, orders, profile });
  } catch (err) {
    console.error('[Dashboard Error]', err.message);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

/**
 * Update user profile (onboarding)
 */
exports.updateProfile = async (req, res) => {
  try {
    const email = req.user.email;
    const { full_name, phone, interested_plan_id } = req.body;

    const { data, error } = await supabase
      .from('users')
      .update({ 
        full_name, 
        phone, 
        interested_plan_id,
        lead_status: 'package_interested' // Update status automatically
      })
      .eq('email', email)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, profile: data });
  } catch (err) {
    console.error('[Update Profile Error]', err.message);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};
