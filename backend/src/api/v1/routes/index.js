const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const paymentController = require('../controllers/paymentController');
const userController = require('../controllers/userController');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// Health Check
router.get('/health', (req, res) => res.json({ status: 'healthy', v: '1.0.0' }));
router.get('/plans', adminController.getPlans); // Reuse controller logic but make it accessible

// Auth Routes
router.post('/auth/send-otp', authController.sendOTP);
router.post('/auth/verify-otp', authController.verifyOTP);
router.post('/auth/login', authController.loginWithPassword);


// Payment Routes
router.post('/payment/create-order', paymentController.createOrder);
router.get('/payment/verify/:orderId', paymentController.verifyOrder);
router.post('/webhook', paymentController.handleWebhook);

// User Routes
router.get('/user/dashboard', authMiddleware, userController.getDashboardData);
router.put('/user/profile', authMiddleware, userController.updateProfile);

// Admin Routes
router.get('/admin/stats', authMiddleware, adminMiddleware, adminController.getDashboardStats);
router.get('/admin/leads', authMiddleware, adminMiddleware, adminController.getLeads);
router.get('/admin/advisors', authMiddleware, adminMiddleware, adminController.getAdvisors);
router.post('/admin/advisors', authMiddleware, adminMiddleware, adminController.createAdvisor);
router.get('/admin/plans', authMiddleware, adminMiddleware, adminController.getPlans);
router.post('/admin/assign-advisor', authMiddleware, adminMiddleware, adminController.assignAdvisor);
router.post('/admin/update-lead-status', authMiddleware, adminMiddleware, adminController.updateLeadStatus);

module.exports = router;


