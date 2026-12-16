// Shared validation rules — messages match the Figma error frames exactly.
export const DEMO_OTP = '482916';
export const DEMO_PASSWORD = 'Aanya@123';
export const EXISTING_EMAIL = 'aanya@example.com';
export const TAKEN_USERNAMES = ['aanya'];
export const USERNAME_SUGGESTIONS = ['aanya.kapoor', 'aanya_k', 'itsaanya'];
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const ERRORS = {
  invalidEmail: 'Please enter a valid email address.',
  weakPassword: 'Password must be 8+ characters and include a letter, a number, and a symbol.',
  incorrectPassword: 'Incorrect password. Try again or reset it.',
  incorrectCode: "That code didn't match. Try again.",
  usernameTaken: 'This username is already taken.',
  photoRequired: 'A profile photo is required',
  photoTooLarge: 'This file is too large. Please use a PNG or JPG under 5MB.',
  uploadFailedTitle: 'Upload failed',
  uploadFailedBody: 'Check your connection and try again.',
};

export function validateEmail(email) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return ERRORS.invalidEmail;
  return '';
}

export function validatePassword(password) {
  const ok = typeof password === 'string' && password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password) && /[^a-zA-Z0-9]/.test(password);
  return ok ? '' : ERRORS.weakPassword;
}

export function validateUsername(username) {
  const u = (username || '').trim().toLowerCase();
  if (!u) return 'Please choose a username.';
  if (!/^[a-z0-9._]{3,20}$/.test(u)) return 'Usernames use 3–20 letters, numbers, dots or underscores.';
  if (TAKEN_USERNAMES.includes(u)) return ERRORS.usernameTaken;
  return '';
}

export function validatePhotoFile(file) {
  if (!file) return '';
  if (file.size > MAX_PHOTO_BYTES) return ERRORS.photoTooLarge;
  const okType = ['image/png', 'image/jpeg'].includes(file.type) || /\.(png|jpe?g)$/i.test(file.name || '');
  if (!okType) return 'failed';
  return '';
}

export function isCorrectOtp(code) {
  return (code || '').replace(/\s/g, '') === DEMO_OTP;
}
