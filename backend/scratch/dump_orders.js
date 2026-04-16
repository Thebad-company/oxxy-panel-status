require('dotenv').config();
const { supabase } = require('../src/config/supabase');

async function dumpOrders() {
    console.log('--- Full Orders Dump ---');
    const { data: orders, error } = await supabase.from('orders').select('user_email, status');
    if (error) {
        console.error(error);
        return;
    }
    console.log(orders);
}

dumpOrders();
