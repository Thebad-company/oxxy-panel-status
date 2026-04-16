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

    if (error) throw error;

    res.json({ success: true, orders });
  } catch (err) {
    console.error('[Dashboard Error]', err.message);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};
