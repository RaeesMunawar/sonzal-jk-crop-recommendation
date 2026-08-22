const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

/**
 * Generate a new TOTP secret for a user
 */
const generateTOTPSecret = (userEmail, appName = 'AuthApp') => {
  const secret = speakeasy.generateSecret({
    length: 20,
    name: `${appName} (${userEmail})`,
    issuer: appName
  });
  return secret;
};

/**
 * Generate a QR code data URL from an otpauth URL
 */
const generateQRCode = async (otpauthUrl) => {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);
    return qrCodeDataUrl;
  } catch (error) {
    throw new Error('Failed to generate QR code');
  }
};

/**
 * Verify a TOTP token against a secret
 */
const verifyTOTPToken = (token, secret) => {
  return speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: token,
    window: 2  // Allow 2 time-step window (±60 seconds)
  });
};

/**
 * Generate backup codes (10 codes, each 8 chars)
 */
const generateBackupCodes = () => {
  const codes = [];
  for (let i = 0; i < 10; i++) {
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    codes.push(code);
  }
  return codes;
};

/**
 * Verify a backup code and remove it from the list
 */
const verifyAndConsumeBackupCode = (inputCode, backupCodes) => {
  const idx = backupCodes.findIndex(
    code => code.toUpperCase() === inputCode.toUpperCase()
  );
  if (idx === -1) return { valid: false, remainingCodes: backupCodes };
  const remainingCodes = backupCodes.filter((_, i) => i !== idx);
  return { valid: true, remainingCodes };
};

module.exports = {
  generateTOTPSecret,
  generateQRCode,
  verifyTOTPToken,
  generateBackupCodes,
  verifyAndConsumeBackupCode
};
