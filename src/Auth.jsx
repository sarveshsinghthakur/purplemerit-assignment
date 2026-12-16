import React, { useEffect, useRef, useState } from 'react';
import {
  DEMO_PASSWORD, EXISTING_EMAIL, ERRORS, USERNAME_SUGGESTIONS,
  validateEmail, validatePassword, validateUsername, validatePhotoFile, isCorrectOtp,
} from './lib/validation.js';

function ErrorLine({ text }) {
  if (!text) return null;
  return <p className="field-error"><span aria-hidden="true">⚠</span> {text}</p>;
}

function PasswordInput({ value, onChange, error, autoFocus }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className={`input-with-eye ${error ? 'input-error' : ''}`}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Password"
          aria-label="Password"
        />
        <button type="button" className="eye-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? '🙈' : '👁'}
        </button>
      </div>
      <ErrorLine text={error} />
    </div>
  );
}

export default function AuthFlow({ onDone }) {
  const [step, setStep] = useState('welcome'); // welcome | enter | create | otp | recovery | resetnew | profile
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [pwd, setPwd] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [notice, setNotice] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [otpContext, setOtpContext] = useState('signup');
  const [resendIn, setResendIn] = useState(30);
  const [firstName, setFirstName] = useState('Aanya');
  const [lastName, setLastName] = useState('Kapoor');
  const [username, setUsername] = useState('aanya');
  const [usernameError, setUsernameError] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [cropZoom, setCropZoom] = useState(1);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [currentPassword, setCurrentPassword] = useState(DEMO_PASSWORD);
  const fileRef = useRef(null);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (step !== 'otp' || resendIn <= 0) return undefined;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, resendIn]);

  const goOtp = (ctx) => {
    setOtpContext(ctx);
    setOtp(['', '', '', '', '', '']);
    setOtpError('');
    setResendIn(30);
    setStep('otp');
  };

  const submitEmail = () => {
    const err = validateEmail(email);
    setEmailError(err);
    if (err) return;
    setNotice('');
    if (email.trim().toLowerCase() === EXISTING_EMAIL) {
      setPwd(''); setPwdError(''); setStep('enter');
    } else {
      setPwd(''); setPwdError(''); setStep('create');
    }
  };

  const social = (provider) => {
    setEmail(EXISTING_EMAIL);
    setEmailError('');
    setNotice('');
    setPwd(''); setPwdError('');
    setStep('enter');
    void provider;
  };

  const submitEnter = () => {
    if (pwd !== currentPassword) { setPwdError(ERRORS.incorrectPassword); return; }
    goOtp('login');
  };

  const submitCreate = () => {
    const err = validatePassword(pwd);
    setPwdError(err);
    if (err) return;
    setCurrentPassword(pwd);
    goOtp('signup');
  };

  const submitResetNew = () => {
    const err = validatePassword(pwd);
    setPwdError(err);
    if (err) return;
    setCurrentPassword(pwd);
    setPwd('');
    setNotice('Password updated. Log in with your new password.');
    setStep('enter');
  };

  const verifyOtp = () => {
    if (!isCorrectOtp(otp.join(''))) { setOtpError(ERRORS.incorrectCode); return; }
    if (otpContext === 'recovery') { setPwd(''); setPwdError(''); setStep('resetnew'); return; }
    setStep('profile');
  };

  const resendOtp = () => {
    if (resendIn > 0) return;
    setOtp(['', '', '', '', '', '']);
    setOtpError('');
    setResendIn(30);
    if (otpRefs.current[0]) otpRefs.current[0].focus();
  };

  const onOtpChange = (i, raw) => {
    const digits = raw.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[i] = digits;
    setOtp(next);
    setOtpError('');
    if (digits && i < 5 && otpRefs.current[i + 1]) otpRefs.current[i + 1].focus();
  };

  const onOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0 && otpRefs.current[i - 1]) otpRefs.current[i - 1].focus();
  };

  const onPickPhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const result = validatePhotoFile(file);
    if (result === 'failed') { setUploadFailed(true); setPhotoError(''); return; }
    if (result) { setPhotoError(result); return; }
    setPhotoUrl(URL.createObjectURL(file));
    setPhotoError('');
    setCropZoom(1);
  };

  const submitProfile = () => {
    if (!photoUrl) { setPhotoError(ERRORS.photoRequired); return; }
    const uErr = validateUsername(username);
    setUsernameError(uErr);
    if (uErr) return;
    onDone({ firstName: firstName.trim() || 'Aanya', lastName: lastName.trim() || 'Kapoor', username: username.trim().toLowerCase(), photoUrl, email });
  };

  const emailPill = (
    <div className="email-pill">
      <span className="email-pill-text">{email}</span>
      <button type="button" className="email-edit" onClick={() => { setStep('welcome'); setPwd(''); setPwdError(''); setNotice(''); }}>Edit</button>
    </div>
  );

  return (
    <div className="auth-card" role="dialog" aria-modal="true" aria-label="Sign in to Creators.app">
      {notice && step === 'enter' && <p className="auth-success">{notice}</p>}

      {step === 'welcome' && (
        <div>
          <div className="auth-logo"><span className="logo-box" aria-hidden="true">■</span></div>
          <h1>Welcome to Creators.app</h1>
          <p className="auth-sub">Please sign in or sign up below</p>
          <label className="field-label" htmlFor="auth-email">Email</label>
          <input
            id="auth-email" className={`text-input ${emailError ? 'input-error' : ''}`} type="email"
            value={email} placeholder="you@example.com" autoFocus
            onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') submitEmail(); }}
          />
          <ErrorLine text={emailError} />
          <button type="button" className="btn-primary" onClick={submitEmail}>Continue with Email</button>
          <div className="auth-divider"><span>or</span></div>
          <button type="button" className="btn-social" onClick={() => social('google')}><span className="g-mark">G</span> Sign in with Google</button>
          <button type="button" className="btn-social" onClick={() => social('apple')}><span aria-hidden="true"></span> Sign in with Apple</button>
          <p className="demo-hint">Demo: existing account <b>aanya@example.com</b> / <b>Aanya@123</b>, or use any new email. Verification code <b>482916</b>.</p>
        </div>
      )}

      {step === 'enter' && (
        <div>
          <button type="button" className="back-btn" onClick={() => setStep('welcome')} aria-label="Back">←</button>
          {emailPill}
          <h2 className="auth-h-left">Enter your password</h2>
          <p className="auth-sub-left">Welcome back! Enter your password to continue.</p>
          <PasswordInput value={pwd} error={pwdError} autoFocus onChange={(v) => { setPwd(v); setPwdError(''); }} />
          <div className="forgot-row">
            <button type="button" className="link-btn" onClick={() => { setStep('recovery'); setEmailError(''); }}>Forgot password?</button>
          </div>
          <button type="button" className="btn-primary" onClick={submitEnter}>Log In</button>
        </div>
      )}

      {step === 'create' && (
        <div>
          <button type="button" className="back-btn" onClick={() => setStep('welcome')} aria-label="Back">←</button>
          {emailPill}
          <h2 className="auth-h-left">Create a password</h2>
          <p className="auth-sub-left">You're creating a new Creators.app account.</p>
          <PasswordInput value={pwd} error={pwd ? validatePassword(pwd) : ''} autoFocus onChange={(v) => { setPwd(v); setPwdError(''); }} />
          <button type="button" className={`btn-primary ${validatePassword(pwd) ? 'btn-disabled' : ''}`} onClick={submitCreate}>Create Account</button>
        </div>
      )}

      {step === 'otp' && (
        <div>
          <button type="button" className="back-btn" onClick={() => setStep(otpContext === 'recovery' ? 'recovery' : 'welcome')} aria-label="Back">←</button>
          <h2 className="auth-h-left">Enter verification code</h2>
          <p className="auth-sub-left">We sent a 6-digit code to +91 98765 43210.</p>
          <div className="otp-row">
            {otp.map((d, i) => (
              <input
                key={i} ref={(el) => { otpRefs.current[i] = el; }}
                className={`otp-box ${otpError ? 'input-error' : ''}`} inputMode="numeric" maxLength="1"
                value={d} aria-label={`Digit ${i + 1}`}
                onChange={(e) => onOtpChange(i, e.target.value)}
                onKeyDown={(e) => onOtpKey(i, e)}
              />
            ))}
          </div>
          <ErrorLine text={otpError} />
          <p className="resend-line">
            Didn't get a code?{' '}
            {resendIn > 0
              ? <span>Resend in 00:{String(resendIn).padStart(2, '0')}</span>
              : <button type="button" className="link-btn" onClick={resendOtp}>Resend code</button>}
          </p>
          <button type="button" className="btn-primary" onClick={verifyOtp}>Verify</button>
          <p className="demo-hint">Demo code: 482916</p>
        </div>
      )}

      {step === 'recovery' && (
        <div>
          <button type="button" className="back-btn" onClick={() => setStep('enter')} aria-label="Back">←</button>
          <h2 className="auth-h-left">Reset your password</h2>
          <p className="auth-sub-left">Enter your email and we'll send a 6-digit reset code.</p>
          <label className="field-label" htmlFor="recovery-email">Email</label>
          <input
            id="recovery-email" className={`text-input ${emailError ? 'input-error' : ''}`} type="email"
            value={email} placeholder="you@example.com" autoFocus
            onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
          />
          <ErrorLine text={emailError} />
          <button type="button" className="btn-primary" onClick={() => {
            const err = validateEmail(email);
            setEmailError(err);
            if (!err) goOtp('recovery');
          }}>Send reset code</button>
        </div>
      )}

      {step === 'resetnew' && (
        <div>
          <h2 className="auth-h-left">Set a new password</h2>
          <p className="auth-sub-left">Choose a password for {email}.</p>
          <PasswordInput value={pwd} error={pwd ? validatePassword(pwd) : ''} autoFocus onChange={(v) => { setPwd(v); setPwdError(''); }} />
          <button type="button" className={`btn-primary ${validatePassword(pwd) ? 'btn-disabled' : ''}`} onClick={submitResetNew}>Reset password</button>
        </div>
      )}

      {step === 'profile' && (
        <div>
          <h2 className="auth-h-center">Complete your profile</h2>
          <p className="auth-sub-center">This is how fans will see you.</p>
          <div className="avatar-wrap">
            <button
              type="button" className={`avatar-btn ${photoError ? 'avatar-error' : ''}`}
              onClick={() => fileRef.current && fileRef.current.click()}
              aria-label="Upload profile photo"
            >
              {photoUrl
                ? <img src={photoUrl} alt="Profile preview" style={{ transform: `scale(${cropZoom})` }} />
                : <span className="avatar-placeholder">👤</span>}
              <span className="avatar-plus" aria-hidden="true">+</span>
            </button>
            <input ref={fileRef} type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" hidden onChange={onPickPhoto} />
          </div>
          <ErrorLine text={photoError} />
          <div className="photo-actions">
            <button type="button" className="link-btn" onClick={() => fileRef.current && fileRef.current.click()}>Upload a PNG or JPG under 5MB</button>
            <button type="button" className="link-btn muted" onClick={() => setUploadFailed(true)}>Simulate upload failure</button>
          </div>
          {photoUrl && (
            <label className="crop-row">Crop photo
              <input type="range" min="1" max="2" step="0.05" value={cropZoom} onChange={(e) => setCropZoom(Number(e.target.value))} />
            </label>
          )}
          <div className="two-col">
            <div>
              <label className="field-label" htmlFor="first-name">First Name</label>
              <input id="first-name" className="text-input light" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="last-name">Last Name</label>
              <input id="last-name" className="text-input light" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <label className="field-label" htmlFor="username">Username</label>
          <input
            id="username" className={`text-input light ${usernameError ? 'input-error' : ''}`} value={username}
            onChange={(e) => { setUsername(e.target.value); setUsernameError(''); }}
          />
          <ErrorLine text={usernameError} />
          {usernameError === ERRORS.usernameTaken && (
            <p className="suggest-row">Try:{' '}
              {USERNAME_SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="suggest-chip" onClick={() => { setUsername(s); setUsernameError(''); }}>{s}</button>
              ))}
            </p>
          )}
          <p className="username-preview">creators.app/{username.trim().toLowerCase() || 'aanya'}</p>
          <button type="button" className="btn-primary" onClick={submitProfile}>Continue</button>
        </div>
      )}

      {uploadFailed && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Upload failed">
          <div className="mini-modal">
            <h3>{ERRORS.uploadFailedTitle}</h3>
            <p>{ERRORS.uploadFailedBody}</p>
            <div className="upload-failed-box"><span className="warn-icon" aria-hidden="true">⚠</span> Upload failed</div>
            <div className="mini-modal-actions">
              <button type="button" className="link-btn dark" onClick={() => setUploadFailed(false)}>Cancel</button>
              <button type="button" className="btn-black-sm" onClick={() => { setUploadFailed(false); if (fileRef.current) fileRef.current.click(); }}>Try Again</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
