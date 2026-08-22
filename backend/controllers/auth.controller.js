const User = require('../models/user.model');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  buildTokenResponse
} = require('../utils/jwt.utils');
const {
  generateTOTPSecret,
  generateQRCode,
  verifyTOTPToken,
  generateBackupCodes,
  verifyAndConsumeBackupCode
} = require('../utils/totp.utils');
const { asyncHandler } = require('../middleware/error.middleware');

// ─────────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────────
const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists'
    });
  }

  // Create user
  const user = await User.create({ firstName, lastName, email, password });

  // Generate tokens
  const { accessToken, refreshToken } = buildTokenResponse(user);

  // Store refresh token
  await User.findByIdAndUpdate(user._id, {
    $push: { refreshTokenFamily: refreshToken }
  });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
        createdAt: user.createdAt
      },
      accessToken,
      refreshToken
    }
  });
});

// ─────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Get user with password
  const user = await User.findOne({ email }).select(
    '+password +twoFactorSecret +twoFactorBackupCodes +refreshTokenFamily +loginAttempts +lockUntil'
  );

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Check if account is locked
  if (user.isLocked) {
    return res.status(423).json({
      success: false,
      message: 'Account temporarily locked due to too many failed attempts. Try again in 1 hour.'
    });
  }

  // Check if account is active
  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Account is deactivated. Please contact support.'
    });
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    await user.incLoginAttempts();
    const remainingAttempts = Math.max(0, 5 - (user.loginAttempts + 1));
    return res.status(401).json({
      success: false,
      message: `Invalid email or password${remainingAttempts > 0 ? `. ${remainingAttempts} attempt(s) remaining.` : '. Account will be locked.'}`
    });
  }

  // 2FA check
  if (user.twoFactorEnabled) {
    // Return a temp flag indicating 2FA is needed
    return res.status(200).json({
      success: true,
      requiresTwoFactor: true,
      message: 'Please enter your 2FA code to continue',
      data: {
        userId: user._id,
        email: user.email
      }
    });
  }

  // Reset login attempts on success
  await user.resetLoginAttempts();

  // Generate tokens
  const { accessToken, refreshToken } = buildTokenResponse(user);

  // Store refresh token (keep last 5)
  const currentFamily = user.refreshTokenFamily || [];
  const updatedFamily = [...currentFamily.slice(-4), refreshToken];
  await User.findByIdAndUpdate(user._id, { refreshTokenFamily: updatedFamily });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
        lastLogin: user.lastLogin
      },
      accessToken,
      refreshToken
    }
  });
});

// ─────────────────────────────────────────────
// VERIFY 2FA ON LOGIN
// ─────────────────────────────────────────────
const verifyLoginTwoFactor = asyncHandler(async (req, res) => {
  const { userId, token, isBackupCode } = req.body;

  if (!userId || !token) {
    return res.status(400).json({ success: false, message: 'User ID and token are required' });
  }

  const user = await User.findById(userId).select(
    '+twoFactorSecret +twoFactorBackupCodes +refreshTokenFamily +loginAttempts +lockUntil'
  );

  if (!user || !user.twoFactorEnabled) {
    return res.status(400).json({ success: false, message: 'Invalid 2FA request' });
  }

  let isValid = false;
  let updatedBackupCodes = user.twoFactorBackupCodes;

  if (isBackupCode) {
    const result = verifyAndConsumeBackupCode(token, user.twoFactorBackupCodes || []);
    isValid = result.valid;
    updatedBackupCodes = result.remainingCodes;
  } else {
    isValid = verifyTOTPToken(token, user.twoFactorSecret);
  }

  if (!isValid) {
    await user.incLoginAttempts();
    return res.status(401).json({ success: false, message: 'Invalid 2FA code' });
  }

  // Update backup codes if consumed
  if (isBackupCode) {
    await User.findByIdAndUpdate(user._id, { twoFactorBackupCodes: updatedBackupCodes });
  }

  await user.resetLoginAttempts();

  const { accessToken, refreshToken } = buildTokenResponse(user);
  const currentFamily = user.refreshTokenFamily || [];
  const updatedFamily = [...currentFamily.slice(-4), refreshToken];
  await User.findByIdAndUpdate(user._id, { refreshTokenFamily: updatedFamily });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
        lastLogin: user.lastLogin
      },
      accessToken,
      refreshToken
    }
  });
});

// ─────────────────────────────────────────────
// REFRESH TOKEN
// ─────────────────────────────────────────────
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Refresh token is required' });
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }

  const user = await User.findById(decoded.id).select('+refreshTokenFamily');
  if (!user) {
    return res.status(401).json({ success: false, message: 'User not found' });
  }

  // Check if refresh token is in family (rotation detection)
  if (!user.refreshTokenFamily || !user.refreshTokenFamily.includes(token)) {
    // Token reuse detected - invalidate all tokens
    await User.findByIdAndUpdate(user._id, { refreshTokenFamily: [] });
    return res.status(401).json({
      success: false,
      message: 'Refresh token reuse detected. Please login again.',
      code: 'TOKEN_REUSE'
    });
  }

  // Rotate tokens
  const { accessToken: newAccessToken, refreshToken: newRefreshToken } = buildTokenResponse(user);

  // Replace old refresh token with new one
  const updatedFamily = user.refreshTokenFamily
    .filter(t => t !== token)
    .slice(-4)
    .concat(newRefreshToken);

  await User.findByIdAndUpdate(user._id, { refreshTokenFamily: updatedFamily });

  res.status(200).json({
    success: true,
    message: 'Token refreshed successfully',
    data: {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    }
  });
});

// ─────────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;

  if (token && req.user) {
    // Remove this specific refresh token from the family
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { refreshTokenFamily: token }
    });
  }

  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

// ─────────────────────────────────────────────
// LOGOUT ALL DEVICES
// ─────────────────────────────────────────────
const logoutAll = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { refreshTokenFamily: [] });

  res.status(200).json({
    success: true,
    message: 'Logged out from all devices successfully'
  });
});

// ─────────────────────────────────────────────
// GET ME
// ─────────────────────────────────────────────
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
        isEmailVerified: user.isEmailVerified,
        profilePicture: user.profilePicture,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      }
    }
  });
});

// ─────────────────────────────────────────────
// SETUP TWO-FACTOR AUTH
// ─────────────────────────────────────────────
const setupTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+twoFactorSecret');

  if (user.twoFactorEnabled) {
    return res.status(400).json({
      success: false,
      message: '2FA is already enabled on this account'
    });
  }

  // Generate secret
  const secret = generateTOTPSecret(user.email, 'AuthApp');
  const qrCode = await generateQRCode(secret.otpauth_url);
  const backupCodes = generateBackupCodes();

  // Store the secret (not yet enabled)
  await User.findByIdAndUpdate(user._id, {
    twoFactorSecret: secret.base32,
    twoFactorBackupCodes: backupCodes
  });

  res.status(200).json({
    success: true,
    message: '2FA setup initiated. Scan the QR code and verify.',
    data: {
      qrCode,
      secret: secret.base32,
      backupCodes
    }
  });
});

// ─────────────────────────────────────────────
// ENABLE TWO-FACTOR AUTH (verify token)
// ─────────────────────────────────────────────
const enableTwoFactor = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const user = await User.findById(req.user._id).select('+twoFactorSecret');

  if (!user.twoFactorSecret) {
    return res.status(400).json({
      success: false,
      message: 'Please initiate 2FA setup first'
    });
  }

  const isValid = verifyTOTPToken(token, user.twoFactorSecret);
  if (!isValid) {
    return res.status(400).json({
      success: false,
      message: 'Invalid TOTP token. Please try again.'
    });
  }

  await User.findByIdAndUpdate(user._id, { twoFactorEnabled: true });

  res.status(200).json({
    success: true,
    message: '2FA has been successfully enabled on your account'
  });
});

// ─────────────────────────────────────────────
// DISABLE TWO-FACTOR AUTH
// ─────────────────────────────────────────────
const disableTwoFactor = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const user = await User.findById(req.user._id).select('+password +twoFactorSecret');

  // Verify password first
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({ success: false, message: 'Invalid password' });
  }

  // Verify TOTP
  const isValid = verifyTOTPToken(token, user.twoFactorSecret);
  if (!isValid) {
    return res.status(400).json({ success: false, message: 'Invalid TOTP token' });
  }

  await User.findByIdAndUpdate(user._id, {
    twoFactorEnabled: false,
    $unset: { twoFactorSecret: 1, twoFactorBackupCodes: 1 }
  });

  res.status(200).json({
    success: true,
    message: '2FA has been disabled on your account'
  });
});

// ─────────────────────────────────────────────
// CHANGE PASSWORD
// ─────────────────────────────────────────────
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isPasswordValid = await user.comparePassword(currentPassword);
  if (!isPasswordValid) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  // Invalidate all refresh tokens for security
  await User.findByIdAndUpdate(user._id, { refreshTokenFamily: [] });

  res.status(200).json({
    success: true,
    message: 'Password changed successfully. Please login again.'
  });
});

module.exports = {
  register,
  login,
  verifyLoginTwoFactor,
  refreshToken,
  logout,
  logoutAll,
  getMe,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  changePassword
};
