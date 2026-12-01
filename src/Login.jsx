import React, { useEffect, useState } from 'react';
import { CalendarCheck, ClipboardList, FileText, Clock, ChevronLeft, CircleAlert } from 'lucide-react';
import { ROLES, DEMO_ACCOUNTS, RESEND_SECONDS, verifyCredentials, issueOtp, checkOtp, startSession, requestPasswordReset } from './auth.js';
import './login.css';

const modules = [
  [CalendarCheck, 'Attendance', 'Track eligibility against the 75% threshold.'],
  [ClipboardList, 'Internal assessment', 'Enter, review and lock IA marks.'],
  [FileText, 'Examinations', 'Schedule papers, rooms and duty rosters.'],
  [Clock, 'Timetable', 'Resolve clashes and cover absent faculty.'],
];

export default function Login({ onSignedIn }) {
  const [view, setView] = useState('signin'); // signin | reset | resetSent | otp
  const [role, setRole] = useState('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState({});
  const [pending, setPending] = useState(null); // { account, challenge }
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const cfg = ROLES[role];

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const pickRole = (r) => { setRole(r); setIdentifier(''); setPassword(''); setError(''); setFieldError({}); };
  const backToSignIn = () => { setView('signin'); setError(''); setFieldError({}); setPending(null); setCode(''); setCodeError(''); };

  const submitSignIn = async (e) => {
    e.preventDefault();
    const fe = {};
    if (!identifier.trim()) fe.id = `Enter your ${cfg.idLabel.toLowerCase()}.`;
    if (!password) fe.pw = 'Enter your password.';
    setFieldError(fe); setError('');
    if (Object.keys(fe).length) return;
    setBusy(true);
    try {
      const { account } = await verifyCredentials(role, identifier, password);
      setPending({ account, challenge: issueOtp() });
      setSecondsLeft(RESEND_SECONDS); setCode(''); setCodeError(''); setView('otp');
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.');
      if (err.code === 'invalid') setFieldError({ id: ' ', pw: "Password doesn't match this ID." });
    } finally { setBusy(false); }
  };

  const submitOtp = (e) => {
    e.preventDefault();
    const result = checkOtp(pending.challenge, code);
    if (result === 'ok') onSignedIn(startSession(pending.account, remember));
    else setCodeError(result === 'expired' ? 'This code has expired. Resend a new one.' : "That code isn't right. Check and try again.");
  };

  const resend = () => {
    setPending((p) => ({ ...p, challenge: issueOtp() }));
    setSecondsLeft(RESEND_SECONDS); setCode(''); setCodeError('');
  };

  const submitReset = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) { setFieldError({ id: 'Enter your USN, employee ID or email.' }); return; }
    setFieldError({}); setBusy(true);
    await requestPasswordReset(identifier);
    setBusy(false); setView('resetSent');
  };

  const mmss = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`;

  return (
    <div className="login-shell">
      <section className="login-brand">
        <div className="login-brand-head">
          <img src="/saptham-logo.png" alt="Saptham logo" />
          <div>
            <h1>Saptham ERP</h1>
            <strong>Academic portal</strong>
            <p>Saptham Institute of Engineering and Technology</p>
          </div>
        </div>
        <div className="login-modules">
          <h2>MODULES</h2>
          {modules.map(([Icon, title, desc]) => (
            <div className="login-module" key={title}>
              <span><Icon size={18} strokeWidth={1.7} /></span>
              <div><strong>{title}</strong><small>{desc}</small></div>
            </div>
          ))}
        </div>
        <div className="login-brand-foot">
          <img src="/saptham-logo.png" alt="Saptham logo" />
          <div><small>Technology partner</small><strong>Saptham</strong></div>
          <small className="login-version">v0.1 · Build 2026.10</small>
        </div>
      </section>

      <main className="login-pane">
        <div className="login-card">
          {view === 'signin' && (
            <form onSubmit={submitSignIn} noValidate>
              <h2>Sign in</h2>
              <p className="login-sub">Choose your role, then enter your details.</p>
              {error && (
                <div className="login-alert" role="alert">
                  <CircleAlert size={16} />
                  <div><strong>We couldn't sign you in</strong><span>{error}</span></div>
                </div>
              )}
              <div className="login-tabs" role="tablist">
                {Object.entries(ROLES).map(([key, r]) => (
                  <button type="button" role="tab" aria-selected={role === key} className={role === key ? 'on' : ''} key={key} onClick={() => pickRole(key)}>{r.label}</button>
                ))}
              </div>
              <label htmlFor="login-id">{cfg.idLabel}</label>
              <input id="login-id" className={fieldError.id ? 'bad' : ''} type={cfg.type} autoComplete={cfg.autoComplete} placeholder={cfg.placeholder.startsWith('e.g.') ? `Enter your ${cfg.idLabel}` : cfg.placeholder} value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
              {fieldError.id?.trim() && <p className="login-field-error"><CircleAlert size={13} />{fieldError.id}</p>}
              <div className="login-row">
                <label htmlFor="login-pw">Password</label>
                <button type="button" className="login-link" onClick={() => { setView('reset'); setError(''); setFieldError({}); }}>Forgot password?</button>
              </div>
              <div className="login-pw">
                <input id="login-pw" className={fieldError.pw ? 'bad' : ''} type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show'}</button>
              </div>
              {fieldError.pw && <p className="login-field-error"><CircleAlert size={13} />{fieldError.pw}</p>}
              <label className="login-check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Keep me signed in on this device</label>
              <button className="login-primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
              <details className="login-demo">
                <summary>Demo accounts</summary>
                {DEMO_ACCOUNTS.map((a) => (
                  <button type="button" key={a.role + a.id} onClick={() => { setRole(a.role); setIdentifier(a.id); setPassword(a.password); setError(''); setFieldError({}); }}>
                    {ROLES[a.role].label}{a.admin ? ' (admin)' : ''}: {a.id} / {a.password}
                  </button>
                ))}
              </details>
              <p className="login-foot">Trouble signing in? Contact the academic office.</p>
            </form>
          )}

          {view === 'reset' && (
            <form onSubmit={submitReset} noValidate>
              <button type="button" className="login-back" onClick={backToSignIn}><ChevronLeft size={14} />Back to sign in</button>
              <h2>Reset your password</h2>
              <p className="login-sub">Enter your USN, employee ID or official email. We'll send a reset link to the email address on file.</p>
              <label htmlFor="reset-id">USN, employee ID or official email</label>
              <input id="reset-id" className={fieldError.id ? 'bad' : ''} placeholder="Enter your ID or email" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
              {fieldError.id && <p className="login-field-error"><CircleAlert size={13} />{fieldError.id}</p>}
              <button className="login-primary" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
              <p className="login-foot">No email on file? Contact the academic office to reset your password.</p>
            </form>
          )}

          {view === 'resetSent' && (
            <div>
              <button type="button" className="login-back" onClick={backToSignIn}><ChevronLeft size={14} />Back to sign in</button>
              <h2>Check your email</h2>
              <p className="login-sub">If an account matches what you entered, a reset link is on its way to the email address on file. The link expires in 30 minutes.</p>
              <button className="login-primary" type="button" onClick={backToSignIn}>Return to sign in</button>
            </div>
          )}

          {view === 'otp' && pending && (
            <form onSubmit={submitOtp} noValidate>
              <button type="button" className="login-back" onClick={backToSignIn}><ChevronLeft size={14} />Back to sign in</button>
              <h2>Enter verification code</h2>
              <p className="login-sub">We sent a 6-digit code to your registered email. It's needed to finish signing in.</p>
              <label htmlFor="otp">6-digit code</label>
              <input id="otp" className={`login-otp ${codeError ? 'bad' : ''}`} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="0 0 0 0 0 0" autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
              {codeError && <p className="login-field-error"><CircleAlert size={13} />{codeError}</p>}
              <button className="login-primary" type="submit" disabled={code.length !== 6}>Verify and continue</button>
              <div className="login-row login-resend">
                {secondsLeft > 0
                  ? <span>Didn't get it? Resend in {mmss}</span>
                  : <button type="button" className="login-link" onClick={resend}>Resend code</button>}
                <button type="button" className="login-link" onClick={backToSignIn}>Use a different account</button>
              </div>
              <p className="login-demo-code" data-testid="demo-otp">Demo only: your code is <b>{pending.challenge.code}</b></p>
              <p className="login-foot">Never share this code with anyone, including college staff.</p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
