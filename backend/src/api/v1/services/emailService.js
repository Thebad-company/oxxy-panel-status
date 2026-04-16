const nodemailer = require('nodemailer');
const config = require('../../../config/env');

const transporter = nodemailer.createTransport({
  host: config.email.smtp.host,
  port: config.email.smtp.port,
  secure: config.email.smtp.secure,
  auth: {
    user: config.email.smtp.user,
    pass: config.email.smtp.pass,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.warn('[SMTP Warning] Failed to connect to Email server:', error.message);
  } else {
    console.log('[SMTP Check] Mail server is ready to take our messages.');
  }
});

exports.sendOTP = async (email, otp) => {
  return transporter.sendMail({
    from: `"Oxxy Auth" <${config.email.from}>`,
    to: email,
    subject: `Your Oxxy Login OTP: ${otp}`,
    html: `
      <div style="font-family: sans-serif; text-align: center; border: 1px solid #eee; padding: 40px; border-radius: 20px;">
        <h1 style="color: #10B981;">Oxxy.in</h1>
        <p>Use the Following OTP to sign in to your secure medical dashboard:</p>
        <div style="font-size: 32px; font-weight: 800; letter-spacing: 5px; color: #111; margin: 30px 0;">${otp}</div>
        <p style="color: #888; font-size: 13px;">This code expires in 5 minutes.</p>
      </div>
    `
  });
};

exports.sendReceipt = async (email, orderId, amount) => {
  return transporter.sendMail({
    from: `"Oxxy Support" <${config.email.from}>`,
    to: email,
    subject: `Medical Savings Confirmed - Order #${orderId}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h1 style="color: #10B981;">Payment Successful!</h1>
        <p>Your Oxxy plan is now active. You can now save up to 40% on your medical bills instantly.</p>
        <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Order ID:</strong> ${orderId}</p>
          <p><strong>Amount Paid:</strong> ₹${amount}</p>
        </div>
        <p>Show your digital card at any network hospital to avail your discount.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #64748b;">This is a system-generated receipt for your purchase on Oxxy.in</p>
      </div>
    `
  });
};
