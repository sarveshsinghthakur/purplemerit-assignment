import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEmail, validatePassword, validateUsername, validatePhotoFile, isCorrectOtp, ERRORS,
} from '../src/lib/validation.js';

test('3a invalid email is rejected with the Figma message', () => {
  assert.equal(validateEmail('aanya.kapoor'), ERRORS.invalidEmail);
  assert.equal(validateEmail('not-an-email'), ERRORS.invalidEmail);
  assert.equal(validateEmail('aanya@example.com'), '');
});

test('3c weak password is rejected (8+ chars, letter, number, symbol)', () => {
  assert.equal(validatePassword('weak123'), ERRORS.weakPassword);
  assert.equal(validatePassword('abcdefgh'), ERRORS.weakPassword);
  assert.equal(validatePassword('Abcd1234'), ERRORS.weakPassword);
  assert.equal(validatePassword('Aanya@123'), '');
});

test('3f taken username is rejected, suggestions are free', () => {
  assert.equal(validateUsername('aanya'), ERRORS.usernameTaken);
  assert.equal(validateUsername('aanya.kapoor'), '');
  assert.equal(validateUsername('itsaanya'), '');
});

test('profile photo over 5MB is too large; gif fails upload', () => {
  assert.equal(validatePhotoFile({ name: 'big.png', size: 6 * 1024 * 1024, type: 'image/png' }), ERRORS.photoTooLarge);
  assert.equal(validatePhotoFile({ name: 'anim.gif', size: 1000, type: 'image/gif' }), 'failed');
  assert.equal(validatePhotoFile({ name: 'me.jpg', size: 1000, type: 'image/jpeg' }), '');
});

test('3e incorrect OTP code does not match; demo code does', () => {
  assert.equal(isCorrectOtp('482916'), true);
  assert.equal(isCorrectOtp('000000'), false);
  assert.equal(isCorrectOtp('48291'), false);
});
