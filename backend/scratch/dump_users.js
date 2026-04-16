require('dotenv').config();
const { supabase } = require('../src/config/supabase');

async function dumpUsers() {
    console.log('--- Full User Dump ---');
    const { data: users, error } = await supabase.from('users').select('*');
    if (error) {
        console.error(error);
        return;
    }
    console.log(users);
}

dumpUsers();
