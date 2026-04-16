const crypto = require('crypto');
const emailService = require('../services/emailService');
const config = require('../../../config/env');
const { cashfree } = require('../../../config/cashfree');
const { supabase } = require('../../../config/supabase');

exports.createOrder = async (req, res) => {
  try {
    console.log('[Payment Checkout] Request received from:', req.body.customer?.email);
    const { amount, customer, items } = req.body;
    const planId = items && items.length > 0 ? items[0] : null;
    const orderId = `ox_${crypto.randomBytes(4).toString('hex')}_${Date.now().toString().slice(-4)}`;

    const frontendUrl = req.headers.origin || config.frontend.url;
    const request = {
      "order_amount": amount,
      "order_currency": "INR",
      "order_id": orderId,
      "customer_details": {
          "customer_id": customer.email.replace(/[^a-zA-Z0-9]/g, '_'),
          "customer_email": customer.email,
          "customer_phone": customer.phone
      },
      "order_meta": { "return_url": `${frontendUrl}/checkout?order_id={order_id}` }
    };

    console.log(`[Payment Checkout] Calling Cashfree for order ${orderId}...`);
    const response = await cashfree.PGCreateOrder(request);
    const paymentSessionId = response.data?.payment_session_id;

    if (!paymentSessionId) {
       console.log('[Payment Checkout] Cashfree responded without session ID', response.data);
       return res.status(500).json({ error: 'Cashfree failed to return a session ID.' });
    }

    console.log(`[Payment Checkout] Cashfree Success. Session ID: ${paymentSessionId}`);

    // Save to Database
    if (supabase) {
      console.log(`[Payment Checkout] Saving details to Supabase database...`);
      // 1. Ensure User Exists / Update Details
      await supabase.from('users').upsert({
        email: customer.email,
        phone: customer.phone,
        full_name: customer.name
      }, { onConflict: 'email' });


      // 2. Insert Pending Order
      const { error: orderError } = await supabase.from('orders').insert({
        id: orderId,
        user_email: customer.email,
        plan_id: planId,
        amount: amount,
        payment_session_id: paymentSessionId,
        status: 'PENDING'
      });

      if (orderError) {
        console.error('[Oxxy DB Error] Failed to save order:', orderError.message);
      } else {
        console.log(`[Oxxy DB] Saved PENDING order ${orderId} for ${customer.email}.`);
      }
    }

    console.log(`[Payment Checkout] Flow complete. Returning session to Frontend.`);
    res.json({ success: true, ...response.data });
  } catch (err) {
    console.error('[Payment Checkout Error] Failed. Reason:', err.message, err.response?.data);
    res.status(500).json({ error: 'Payment initialization failed', details: err.message });
  }
};

exports.handleWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    const rawBody = JSON.stringify(req.body);
    
    // Use SDK for secure verification
    cashfree.PGVerifyWebhookSignature(signature, rawBody, timestamp);

    const { order, customer_details, payment } = req.body.data;
    console.log(`[Webhook] Verified: ${order.order_id} - ${order.order_status}`);
    
    if (order.order_status === 'PAID') {
      if (supabase) {
        const updateData = { 
          status: 'PAID', 
          updated_at: new Date().toISOString() 
        };

        // Save the Cashfree payment ID if available
        if (payment && payment.cf_payment_id) {
          updateData.cf_payment_id = payment.cf_payment_id;
          console.log(`[Webhook] Payment ID: ${payment.cf_payment_id}`);
        }

        const { error } = await supabase.from('orders').update(updateData).eq('id', order.order_id);
        
        if (error) {
          console.error('[Oxxy DB Error] Failed to mark order PAID:', error.message);
          // Fallback if column 'cf_payment_id' doesn't exist yet
          if (error.message.includes('cf_payment_id')) {
            delete updateData.cf_payment_id;
            await supabase.from('orders').update(updateData).eq('id', order.order_id);
          }
        } else {
          console.log(`[Oxxy DB] Order ${order.order_id} marked as PAID.`);
        }
      }
      await emailService.sendReceipt(customer_details.customer_email, order.order_id, order.order_amount);
    }
    res.status(200).send('OK');
  } catch (err) {
    console.error('[Webhook Error]', err.message);
    res.status(401).send('Verification Failed');
  }
};

/**
 * Endpoint to check if an order has been paid in Supabase
 */
exports.verifyOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!supabase) return res.status(500).json({ error: 'DB not connected' });

    // 1. Check local database first
    let { data, error } = await supabase
      .from('orders')
      .select('status, user_email, amount, plans(title)')
      .eq('id', orderId)
      .single();
    
    if (error) throw error;

    // 2. If PENDING, proactively check Cashfree (Crucial for local dev where webhooks fail)
    if (data.status === 'PENDING') {
      try {
        console.log(`[Payment Verify] Order ${orderId} is PENDING in DB. Checking Cashfree...`);
        // Correct method name is PGGetOrder or PGFetchOrder depending on SDK version
        // Trying PGFetchOrder (legacy or alternative naming)
        const cfResponse = await cashfree.PGFetchOrder(orderId);
        
        console.log(`[Payment Verify] Cashfree API Response for ${orderId}:`, JSON.stringify(cfResponse.data, null, 2));
        
        const cfStatus = cfResponse.data?.order_status;

        if (cfStatus === 'PAID') {
          console.log(`[Payment Verify] Cashfree confirmed PAID for ${orderId}. Updating DB...`);
          
          // 1. First try updating with basic info
          const basicUpdate = { 
            status: 'PAID', 
            updated_at: new Date().toISOString() 
          };
          
          let { error: updateError } = await supabase.from('orders').update(basicUpdate).eq('id', orderId);
          
          if (updateError) {
            console.error('[Payment Verify DB Error] Basic update failed:', updateError.message);
          } else {
            // 2. Then try updating with cf_payment_id (optional column)
            try {
               const paymentsRes = await cashfree.PGOrderFetchPayments(orderId);
               const successPayment = paymentsRes.data?.find(p => p.payment_status === 'SUCCESS');
               
               if (successPayment?.cf_payment_id) {
                 await supabase.from('orders')
                   .update({ cf_payment_id: successPayment.cf_payment_id.toString() })
                   .eq('id', orderId);
               }
            } catch (payErr) {
               console.warn('[Payment Verify] Extra payment metadata sync failed (not critical):', payErr.message);
            }
            
            data.status = 'PAID';
            console.log(`[Payment Verify] DB updated to PAID for ${orderId}`);
            await emailService.sendReceipt(data.user_email, orderId, data.amount);
          }
        }
      } catch (cfErr) {
        console.error('[Payment Verify CF Error] Cashfree connection failed:', cfErr.message);
        // We catch here so the global try/catch doesn't trigger a 500 error
      }
    }

    res.json({ 
      success: true, 
      status: data.status,
      plan_title: data.plans?.title
    });
  } catch (err) {
    console.error('[Verify Order Error Global]', err.message);
    res.status(500).json({ error: 'Failed to verify order', details: err.message });
  }
};
