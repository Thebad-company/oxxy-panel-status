require('dotenv').config();
const { supabase } = require('../src/config/supabase');

async function debugDb() {
    console.log('--- Database Lead Inspection ---');
    try {
        const { data: users, error: userError } = await supabase.from('users').select('*');
        if (userError) {
            console.error('Error fetching users:', userError.message);
            return;
        }
        
        const { data: orders, error: orderError } = await supabase.from('orders').select('user_email').eq('status', 'PAID');
        if (orderError) {
            console.error('Error fetching paid orders:', orderError.message);
            return;
        }

        const paidEmails = new Set(orders.map(o => o.user_email));
        const leads = users.filter(u => !paidEmails.has(u.email));

        console.log(`Total Users: ${users.length}`);
        console.log(`Paid Customers: ${paidEmails.size}`);
        console.log(`Calculated Leads: ${leads.length}`);
        
        if (leads.length > 0) {
            console.log('First 3 leads:', leads.slice(0, 3).map(l => l.email));
        } else {
            console.log('NO LEADS FOUND IN DATABASE.');
        }
    } catch (e) {
        console.error('Script Error:', e.message);
    }
}

debugDb();
