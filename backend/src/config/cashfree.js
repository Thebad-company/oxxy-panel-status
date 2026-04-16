const { Cashfree, CFEnvironment } = require('cashfree-pg');
const config = require('./env');

// Map string environment to SDK Enum
const environment = config.cashfree.env === 'PRODUCTION' 
    ? CFEnvironment.PRODUCTION 
    : CFEnvironment.SANDBOX;

// Initialize the Cashfree Instance (v5.0+)
const cashfree = new Cashfree(
    environment,
    config.cashfree.appId,
    config.cashfree.secretKey
);

// Set the API Version globally for this instance
cashfree.XApiVersion = "2023-08-01";

module.exports = { cashfree };
