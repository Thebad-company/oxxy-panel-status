const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Need service role for batch updates

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const generateEnquiryId = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = 'OX-';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

async function repairEnquiryIds() {
    console.log('🔄 Starting Enquiry ID repair for existing users...');

    // 1. Fetch users without an enquiry_id
    const { data: users, error } = await supabase
        .from('users')
        .select('id, email, enquiry_id')
        .or('enquiry_id.is.null,enquiry_id.eq.""');

    if (error) {
        console.error('❌ Error fetching users:', error.message);
        return;
    }

    if (!users || users.length === 0) {
        console.log('✅ No users found without Enquiry IDs.');
        return;
    }

    console.log(`Found ${users.length} users to update.`);

    for (const user of users) {
        const newId = generateEnquiryId();
        console.log(`Updating ${user.email} -> ${newId}`);
        
        const { error: updateError } = await supabase
            .from('users')
            .update({ enquiry_id: newId })
            .eq('id', user.id);

        if (updateError) {
            console.error(`❌ Failed to update ${user.email}:`, updateError.message);
        }
    }

    console.log('🎉 Repair complete!');
}

repairEnquiryIds();
