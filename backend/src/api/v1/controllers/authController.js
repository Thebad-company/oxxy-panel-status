const jwt = require('jsonwebtoken');
const emailService = require('../services/emailService');
const config = require('../../../config/env');

// Temporary in-memory OTP store (Production: Use Redis)
const otpStore = new Map();

exports.sendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) return res.status(400).json({ error: 'Valid email is required' });

    // Generate real 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email, { otp, expires: Date.now() + 300000 });

    console.log(`[Auth] Dispatching real OTP to ${email}`);
    console.log(`\x1b[36m%s\x1b[0m`, `-----> DEV OTP CODE FOR ${email}: ${otp} <-----`);
    
    // Send email using real SMTP transport (fire and forget so it doesn't hang)
    emailService.sendOTP(email, otp).catch(e => console.log('[SMTP Error] Failed to send email:', e.message));
    
    res.json({ success: true, message: 'OTP sent successfully to your email.' });
  } catch (err) {
    console.error('[Auth Error] Failed to send OTP:', err);
    res.status(500).json({ error: 'Failed to send OTP to email. Check SMTP setup.' });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const { supabase } = require('../../../config/supabase');
    const stored = otpStore.get(email);

    if (!stored || stored.expires < Date.now()) {
      otpStore.delete(email);
      return res.status(400).json({ error: 'OTP expired' });
    }

    if (stored.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });

    otpStore.delete(email);

    // Helper to generate a unique Enquiry ID
    const generateEnquiryId = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid ambiguous chars
      let result = 'OX-';
      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };

    // 1. Ensure user exists in DB and get their role
    let role = 'user';
    let fullName = '';
    let enquiryId = '';

    if (supabase) {
      const { data: user, error: fetchError } = await supabase
        .from('users')
        .select('role, full_name, enquiry_id')
        .eq('email', email)
        .single();

      if (user) {
        role = user.role || 'user';
        fullName = user.full_name || '';
        enquiryId = user.enquiry_id || '';
      } else {
        // Create as a new lead
        const { source } = req.body;
        const newEnquiryId = generateEnquiryId();
        
        const { error: insertError } = await supabase
          .from('users')
          .insert({ 
            email, 
            lead_status: 'lead',
            source: source || 'direct',
            enquiry_id: newEnquiryId
          });
        
        if (insertError) {
          console.error('[Auth DB Error] Failed to create lead:', insertError.message);
        } else {
          enquiryId = newEnquiryId;
        }
      }
    }

    // 2. Generate token with role
    const token = jwt.sign(
      { email, role }, 
      config.auth.jwtSecret, 
      { expiresIn: config.auth.jwtExpiresIn }
    );

    res.json({ 
      success: true, 
      token, 
      user: { email, role, full_name: fullName } 
    });
  } catch (err) {
    console.error('[Auth Error] OTP Verification failed:', err);
    res.status(500).json({ error: 'Verification failed' });
  }
};

/**
 * Hardcoded Admin Login (admin@oxxy.in / oxxyhealthcare)
 */
exports.loginWithPassword = async (req, res) => {
    try {
        const { email, password } = req.body;
        const { supabase } = require('../../../config/supabase');

        console.log(`[Admin Login Attempt] Email: ${email}`);

        // Robust check with trim and case-insensitivity
        if (email && email.trim().toLowerCase() === 'admin@oxxy.in' && 
            password && password.trim() === 'oxxyhealthcare') {
            
            const role = 'admin';
            const fullName = 'Oxxy Administrator';

            console.log('[Admin Login] Credentials matched. Processing session...');

            // Sync with DB
            if (supabase) {
                // Try with role first, if it fails, try without it
                const { error } = await supabase.from('users').upsert({ 
                    email: email.trim().toLowerCase(), 
                    full_name: fullName 
                }, { onConflict: 'email' });
                
                if (error) console.error('[Admin Login DB Error]', error.message);
            }

            const token = jwt.sign(
                { email: email.trim().toLowerCase(), role }, 
                config.auth.jwtSecret, 
                { expiresIn: config.auth.jwtExpiresIn }
            );

            return res.json({ 
                success: true, 
                token, 
                user: { email: email.trim().toLowerCase(), role, full_name: fullName } 
            });
        }

        console.warn(`[Admin Login Failed] Invalid credentials for: ${email}`);
        res.status(401).json({ error: 'Invalid admin credentials' });
    } catch (err) {
        console.error('[Admin Login Error]', err.message);
        res.status(500).json({ error: 'Login failed' });
    }
};



