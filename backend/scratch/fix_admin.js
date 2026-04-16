require('dotenv').config();
const { supabase } = require('../src/config/supabase');

async function fixAdmin() {
    console.log('--- Setting admin@oxxy.in to admin role ---');
    const { data, error } = await supabase
        .from('users')
        .update({ role: 'admin' })
        .eq('email', 'admin@oxxy.in');
    
    if (error) {
        console.error(error);
    } else {
        console.log('Admin role updated successfully!');
    }
}

fixAdmin();
