const { Schema, model } = require('mongoose');

const otpSchema = new Schema({
  phone: { type: String, required: true, index: true },
  code: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  // Issued as the on-screen demo code rather than sent over WhatsApp
  demo: { type: Boolean, default: false },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = model('OtpCode', otpSchema);
