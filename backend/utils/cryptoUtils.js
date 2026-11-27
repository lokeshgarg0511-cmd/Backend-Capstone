const crypto = require('crypto');

/**
 * Generate a unique, professional booking code in format: EVP-A7K92M4X
 */
const generateBookingCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // exclude ambiguous characters (I, O, 0, 1)
  const randomBytes = crypto.randomBytes(8);
  let code = 'EVP-';
  for (let i = 0; i < 8; i++) {
    code += chars[randomBytes[i] % chars.length];
  }
  return code;
};

/**
 * Generate a secure random token for password resets
 */
const generateResetToken = () => {
  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  return { resetToken, hashedToken };
};

/**
 * Hash a plain text token with SHA-256
 */
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

module.exports = {
  generateBookingCode,
  generateResetToken,
  hashToken
};
