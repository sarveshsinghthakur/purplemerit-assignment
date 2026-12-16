import React, { useMemo, useState } from 'react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIMES = [];
for (let h = 0; h < 24; h++) {
  for (const m of [0, 30]) {
    const hh = h % 12 === 0 ? 12 : h % 12;
    TIMES.push(`${hh}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`);
  }
}
const clone = (v) => JSON.parse(JSON.stringify(v));

function initialSettings() {
  return {
    weekly: [
      { day: 'Monday', enabled: true, ranges: [{ start: '10:00 AM', end: '1:00 PM' }, { start: '3:00 PM', end: '6:00 PM' }] },
      { day: 'Tuesday', enabled: true, ranges: [{ start: '10:00 AM', end: '1:00 PM' }] },
      { day: 'Wednesday', enabled: false, ranges: [] },
      { day: 'Thursday', enabled: true, ranges: [{ start: '2:00 PM', end: '6:00 PM' }] },
      { day: 'Friday', enabled: true, ranges: [{ start: '10:00 AM', end: '4:00 PM' }] },
      { day: 'Saturday', enabled: false, ranges: [] },
      { day: 'Sunday', enabled: false, ranges: [] },
    ],
    unavailable: [{ id: 'u1', label: 'OCT 15–18', reason: 'Travelling / Unavailable all day' }],
    breakMins: '15',
    timezone: 'Asia/Kolkata (IST)',
    prices: { 15: 9, 30: 15, 60: 25 },
  };
}

const INITIAL_REQUESTS = [
  { id: 'r1', fan: 'Priya Sharma', duration: 30, when: 'Today · 4:00 PM', price: 15, note: 'Hi! I would love a quick catch-up about your new series and your approach to fitness.', status: 'pending', refunded: false },
  { id: 'r2', fan: 'Rohan Mehta', duration: 15, when: 'Tomorrow · 11:30 AM', price: 9, note: 'Birthday shout-out for my sister, please!', status: 'pending', refunded: false },
  { id: 'r3', fan: 'Sana Khan', duration: 60, when: 'Fri · 5:00 PM', price: 25, note: 'Career advice chat — switching into content full-time.', status: 'pending', refunded: false },
];

export default function Dashboard({ profile, onLogout }) {
  const [tab, setTab] = useState('calls');
  const [saved, setSaved] = useState(() => initialSettings());
  const [draft, setDraft] = useState(() => initialSettings());
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [upcoming] = useState([
    { id: 'c1', fan: 'Meera Iyer', when: 'Today · in 10 minutes', duration: 30, joinOpen: true },
    { id: 'c2', fan: 'Arjun Patel', when: 'Tomorrow · 12:00 PM', duration: 15, joinOpen: false },
  ]);
  const [view, setView] = useState('creator'); // creator | fan
  const [selectedReq, setSelectedReq] = useState(null);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [pendingTab, setPendingTab] = useState(null);
  const [addUnavailOpen, setAddUnavailOpen] = useState(false);
  const [unavailLabel, setUnavailLabel] = useState('');
  const [unavailReason, setUnavailReason] = useState('');
  const [copyDay, setCopyDay] = useState(null);
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [callModal, setCallModal] = useState(null);
  const [moreMenuFor, setMoreMenuFor] = useState(null);
  // fan booking form
  const [fanDuration, setFanDuration] = useState(30);
  const [fanSlot, setFanSlot] = useState('');
  const [fanName, setFanName] = useState('');
  const [fanBooked, setFanBooked] = useState(false);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);
  const initials = `${(profile.firstName || 'A')[0]}${(profile.lastName || 'K')[0]}`.toUpperCase();
  const displayName = `${profile.firstName || 'Aanya'} ${profile.lastName || 'Kapoor'}`;
  const username = profile.username || 'aanya';

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3200); };

  const saveNow = (after) => {
    setSaving(true);
    setTimeout(() => {
      setSaved(clone(draft));
      setSaving(false);
      flash('Changes saved');
      if (after) after();
    }, 900);
  };

  const switchTab = (next) => {
    if (next === tab) return;
    if (dirty) { setPendingTab(next); return; }
    setTab(next);
  };

  const updateDay = (idx, patch) => {
    setDraft((d) => {
      const weekly = d.weekly.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        if (patch.enabled && next.ranges.length === 0) next.ranges = [{ start: '10:00 AM', end: '1:00 PM' }];
        if (!patch.enabled) next.ranges = [];
        return next;
      });
      return { ...d, weekly };
    });
  };

  const updateRange = (dayIdx, rIdx, field, value) => {
    setDraft((d) => ({
      ...d,
      weekly: d.weekly.map((row, i) => i === dayIdx
        ? { ...row, ranges: row.ranges.map((r, j) => (j === rIdx ? { ...r, [field]: value } : r)) }
        : row),
    }));
  };

  const sameRanges = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  const doCopy = (fromIdx, toIdx) => {
    const src = draft.weekly[fromIdx];
    setDraft((d) => ({
      ...d,
      weekly: d.weekly.map((row, i) => (i === toIdx ? { ...row, enabled: true, ranges: clone(src.ranges) } : row)),
    }));
  };

  const acceptRequest = (req) => {
    setRequests((rs) => rs.map((r) => (r.id === req.id ? { ...r, status: 'accepted' } : r)));
    setSelectedReq(null);
    flash(`Accepted ${req.fan.split(' ')[0]}'s request`);
  };

  const confirmDecline = () => {
    if (!declineTarget) return;
    setRequests((rs) => rs.map((r) => (r.id === declineTarget.id ? { ...r, status: 'declined', refunded: true } : r)));
    flash(`${declineTarget.fan.split(' ')[0]} refunded`);
    setDeclineTarget(null);
    setSelectedReq(null);
  };

  const submitFanBooking = () => {
    const slot = fanSlot || 'Today · 4:00 PM';
    const name = fanName.trim() || 'Priya Sharma';
    setRequests((rs) => [{
      id: `r${Date.now()}`, fan: name, duration: fanDuration, when: slot,
      price: draft.prices[fanDuration], note: 'Booked from your public page.', status: 'pending', refunded: false,
    }, ...rs]);
    setFanBooked(true);
  };

  if (view === 'fan') {
    const slots = [];
    draft.weekly.filter((d) => d.enabled).forEach((d) => d.ranges.forEach((r) => slots.push(`${d.day === 'Monday' ? 'Today' : d.day} · ${r.start}`)));
    return (
      <div className="fan-page">
        <header className="fan-topbar">
          <span className="logo-box">■</span> Creators.app
          <button type="button" className="btn-ghost" onClick={() => setView('creator')}>← Back to creator view</button>
        </header>
        <main className="fan-main">
          <div className="fan-hero">
            {profile.photoUrl ? <img className="fan-avatar" src={profile.photoUrl} alt={displayName} /> : <div className="fan-avatar fan-avatar-fallback">{initials}</div>}
            <h1>{displayName}</h1>
            <p className="muted">creators.app/{username} · Book a one-to-one call</p>
          </div>
          <h2>Choose a call length</h2>
          <div className="duration-row">
            {[15, 30, 60].map((mins) => (
              <button key={mins} type="button" className={`duration-card ${fanDuration === mins ? 'selected' : ''}`} onClick={() => setFanDuration(mins)}>
                <b>{mins} min</b><span>${draft.prices[mins]}</span>
              </button>
            ))}
          </div>
          <h2>Pick a time</h2>
          <div className="slot-row">
            {slots.slice(0, 8).map((s) => (
              <button key={s} type="button" className={`slot-chip ${fanSlot === s ? 'selected' : ''}`} onClick={() => setFanSlot(s)}>{s}</button>
            ))}
          </div>
          <label className="field-label" htmlFor="fan-name">Your name</label>
          <input id="fan-name" className="text-input light" value={fanName} placeholder="e.g. Priya Sharma" onChange={(e) => setFanName(e.target.value)} />
          {fanBooked ? (
            <div className="success-box">
              <p>Request sent! {displayName.split(' ')[0]} will confirm your {fanDuration}-minute call{fanSlot ? ` for ${fanSlot}` : ''}.</p>
              <button type="button" className="btn-primary" onClick={() => setView('creator')}>See it in creator requests</button>
            </div>
          ) : (
            <button type="button" className="btn-primary" onClick={submitFanBooking}>Request booking · ${draft.prices[fanDuration]}</button>
          )}
        </main>
        {toast && <div className="toast">{toast}</div>}
      </div>
    );
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="side-logo"><span className="logo-box">■</span> Creators.app</div>
        <p className="side-label">YOUR WEBSITE</p>
        <button type="button" className="website-pill" onClick={() => setView('fan')}>
          <span className="website-aa">{initials}</span> creators.app/{username} <span aria-hidden="true">›</span>
        </button>
        <p className="side-label">OVERVIEW</p>
        <nav>
          <button type="button" className="side-link" onClick={() => flash('Home is not part of this demo')}>⌂ Home</button>
          <button type="button" className="side-link active" onClick={() => switchTab('calls')}>🎥 Bookings</button>
          <button type="button" className="side-link" onClick={() => flash('Messages is not part of this demo')}>💬 Messages</button>
          <button type="button" className="side-link" onClick={() => flash('Analytics is not part of this demo')}>📊 Analytics</button>
        </nav>
        <p className="side-label">MAIN</p>
        <nav>
          <button type="button" className="side-link" onClick={() => flash('Brands & Work is not part of this demo')}>💼 Brands &amp; Work <span className="badge-red">3</span></button>
          <button type="button" className="side-link" onClick={() => flash('Scheduling Posts is not part of this demo')}>🗓 Scheduling Posts</button>
        </nav>
        <div className="side-footer">
          {profile.photoUrl ? <img className="side-avatar" src={profile.photoUrl} alt="" /> : <span className="side-avatar side-avatar-fallback">{initials}</span>}
          <span className="side-user">{displayName}</span>
          <button type="button" className="link-btn" onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <main className="dash-main">
        <p className="back-line">← Bookings</p>
        <div className="dash-head">
          <div>
            <h1>{tab === 'calls' ? 'Calls' : tab === 'availability' ? 'Availability' : 'Pricing'}</h1>
            <p className="muted">{tab === 'calls' ? 'Review fan requests and join your upcoming calls.' : tab === 'availability' ? 'Set when people can book you, and what your calls cost.' : 'Set what fans pay for each call length.'}</p>
          </div>
          <div className="dash-head-actions">
            {tab !== 'calls' && (
              <select className="tz-select" value={draft.timezone} onChange={(e) => setDraft((d) => ({ ...d, timezone: e.target.value }))} aria-label="Timezone">
                <option>Asia/Kolkata (IST)</option><option>Asia/Dubai (GST)</option><option>Europe/London (BST)</option><option>America/New_York (ET)</option>
              </select>
            )}
            {tab !== 'calls' && (
              <button type="button" className="btn-save" disabled={!dirty || saving} onClick={() => saveNow()}>
                {saving ? 'Saving…' : tab === 'pricing' ? 'Save pricing' : 'Save availability'}
              </button>
            )}
            {tab === 'pricing' && dirty && <span className="unsaved-pill">Unsaved changes</span>}
          </div>
        </div>

        <div className="tabs" role="tablist">
          {[['calls', 'Calls'], ['availability', 'Availability'], ['pricing', 'Pricing']].map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} className={`tab-btn ${tab === key ? 'active' : ''}`} onClick={() => switchTab(key)}>{label}</button>
          ))}
        </div>

        {tab === 'calls' && (
          <div>
            {showIntro && (
              <section className="card intro-card">
                <h3>Book paid one-to-one calls with your fans</h3>
                <p>Set your hours and prices, then fans can request a call from your page. You approve every request before it is confirmed.</p>
                <div className="row-gap">
                  <button type="button" className="btn-black-sm" onClick={() => switchTab('availability')}>Get started</button>
                  <button type="button" className="link-btn dark" onClick={() => setShowIntro(false)}>Dismiss</button>
                </div>
              </section>
            )}
            <div className="notify-banner" role="status">
              <span>🔔</span> Your call with <b>Meera Iyer</b> starts in 10 minutes.
              <button type="button" className="link-btn" onClick={() => setCallModal(upcoming[0])}>Join now</button>
            </div>
            <section className="card">
              <h3>Pending requests</h3>
              {requests.filter((r) => r.status === 'pending').length === 0 && <p className="muted">No pending requests.</p>}
              {requests.map((r) => (
                <div key={r.id} className="request-row">
                  <div>
                    <b>{r.fan}</b> <span className="muted">· {r.duration} min · {r.when} · ${r.price}</span>
                    {r.status === 'accepted' && <span className="status-chip ok">Accepted</span>}
                    {r.status === 'declined' && <span className="status-chip bad">Declined{r.refunded ? ` · ${r.fan.split(' ')[0]} refunded` : ''}</span>}
                    <p className="request-note">{r.note}</p>
                  </div>
                  {r.status === 'pending' && (
                    <div className="row-gap">
                      <button type="button" className="btn-outline" onClick={() => setDeclineTarget(r)}>Decline</button>
                      <button type="button" className="btn-black-sm" onClick={() => setSelectedReq(r)}>View details</button>
                    </div>
                  )}
                </div>
              ))}
            </section>
            <section className="card">
              <h3>Upcoming calls</h3>
              {upcoming.map((c) => (
                <div key={c.id} className="request-row">
                  <div><b>{c.fan}</b> <span className="muted">· {c.when} · {c.duration} min</span>
                    {c.joinOpen && <span className="status-chip ok">Join window open</span>}
                  </div>
                  <div className="row-gap relative-wrap">
                    {c.joinOpen && <button type="button" className="btn-black-sm" onClick={() => setCallModal(c)}>Join now</button>}
                    <button type="button" className="btn-outline" onClick={() => setMoreMenuFor(moreMenuFor === c.id ? null : c.id)} aria-label="More actions">•••</button>
                    {moreMenuFor === c.id && (
                      <div className="more-menu">
                        <button type="button" onClick={() => { setMoreMenuFor(null); flash('Reschedule link sent to ' + c.fan.split(' ')[0]); }}>Reschedule</button>
                        <button type="button" onClick={() => { setMoreMenuFor(null); flash('Cancel options sent to ' + c.fan.split(' ')[0]); }}>Cancel call</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {tab === 'availability' && (
          <div className="avail-grid">
            <section className="card">
              <h3>Weekly hours</h3>
              <p className="muted">Set when you're free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent's hours while it's on.</p>
              {draft.weekly.map((row, i) => (
                <div key={row.day} className="day-row">
                  <label className="day-check">
                    <input type="checkbox" checked={row.enabled} onChange={(e) => updateDay(i, { enabled: e.target.checked })} />
                    <span>{row.day}</span>
                  </label>
                  <div className="day-ranges">
                    {row.ranges.map((r, j) => (
                      <span key={j} className="range-edit">
                        <select value={r.start} onChange={(e) => updateRange(i, j, 'start', e.target.value)} aria-label={`${row.day} start`}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
                        <span>–</span>
                        <select value={r.end} onChange={(e) => updateRange(i, j, 'end', e.target.value)} aria-label={`${row.day} end`}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
                        <button type="button" className="icon-btn" aria-label="Remove hours" onClick={() => setDraft((d) => ({ ...d, weekly: d.weekly.map((x, xi) => xi === i ? { ...x, ranges: x.ranges.filter((_, rj) => rj !== j) } : x) }))}>×</button>
                      </span>
                    ))}
                    {row.enabled && (
                      <button type="button" className="btn-outline small" onClick={() => setDraft((d) => ({ ...d, weekly: d.weekly.map((x, xi) => xi === i ? { ...x, ranges: [...x.ranges, { start: '6:00 PM', end: '8:00 PM' }] } : x) }))}>+ Add hours</button>
                    )}
                  </div>
                  {row.enabled && <button type="button" className="copy-btn" onClick={() => setCopyDay(i)}>⧉ Copy</button>}
                </div>
              ))}
            </section>
            <div>
              <section className="card">
                <h3>Unavailable days</h3>
                <p className="muted">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
                {draft.unavailable.map((u) => (
                  <div key={u.id} className="unavail-row">
                    <span><b>{u.label}</b> <span className="muted">{u.reason}</span></span>
                    <button type="button" className="icon-btn" aria-label="Remove unavailable days" onClick={() => setDraft((d) => ({ ...d, unavailable: d.unavailable.filter((x) => x.id !== u.id) }))}>×</button>
                  </div>
                ))}
                <button type="button" className="btn-outline full" onClick={() => setAddUnavailOpen(true)}>Add unavailable days</button>
              </section>
              <section className="card">
                <h3>Booking rules</h3>
                <p className="muted">Recommended settings — most creators keep these.</p>
                <label className="rule-row">Break between calls
                  <select value={draft.breakMins} onChange={(e) => setDraft((d) => ({ ...d, breakMins: e.target.value }))}>
                    <option value="0">None</option><option value="5">5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="30">30 min</option>
                  </select>
                </label>
              </section>
            </div>
          </div>
        )}

        {tab === 'pricing' && (
          <section className="card">
            <h3>Call pricing</h3>
            <p className="muted">Fans see these prices on your page. Changes need saving — switching tabs with unsaved changes will ask first.</p>
            {[15, 30, 60].map((mins) => (
              <label key={mins} className="rule-row">{mins}-minute call
                <span className="price-input">$<input type="number" min="0" value={draft.prices[mins]} onChange={(e) => setDraft((d) => ({ ...d, prices: { ...d.prices, [mins]: e.target.value === '' ? '' : Number(e.target.value) } }))} aria-label={`${mins} minute price`} /></span>
              </label>
            ))}
          </section>
        )}
      </main>

      {selectedReq && (
        <div className="side-panel-backdrop" onClick={() => setSelectedReq(null)}>
          <aside className="side-panel" onClick={(e) => e.stopPropagation()} aria-label="Request details">
            <button type="button" className="icon-btn panel-close" onClick={() => setSelectedReq(null)} aria-label="Close">×</button>
            <h3>{selectedReq.fan}</h3>
            <p className="muted">{selectedReq.duration} min · {selectedReq.when} · ${selectedReq.price}</p>
            <p>{selectedReq.note}</p>
            <div className="row-gap">
              <button type="button" className="btn-black-sm" onClick={() => acceptRequest(selectedReq)}>Accept request</button>
              <button type="button" className="btn-outline" onClick={() => setDeclineTarget(selectedReq)}>Decline</button>
            </div>
          </aside>
        </div>
      )}

      {declineTarget && (
        <div className="modal-backdrop">
          <div className="mini-modal" role="dialog" aria-label="Decline request">
            <h3>Decline {declineTarget.fan.split(' ')[0]}'s request?</h3>
            <p>{declineTarget.fan} will be refunded ${declineTarget.price} for the {declineTarget.duration}-minute call on {declineTarget.when}.</p>
            <div className="mini-modal-actions">
              <button type="button" className="link-btn dark" onClick={() => setDeclineTarget(null)}>Keep request</button>
              <button type="button" className="btn-black-sm" onClick={confirmDecline}>Decline &amp; refund</button>
            </div>
          </div>
        </div>
      )}

      {pendingTab && (
        <div className="modal-backdrop">
          <div className="mini-modal" role="dialog" aria-label="Unsaved changes">
            <h3>Unsaved changes</h3>
            <p>You have unsaved changes. Switch tabs and lose them, or save first?</p>
            <div className="mini-modal-actions stack">
              <button type="button" className="link-btn dark" onClick={() => setPendingTab(null)}>Keep editing</button>
              <button type="button" className="btn-outline" onClick={() => { setDraft(clone(saved)); setTab(pendingTab); setPendingTab(null); }}>Discard changes</button>
              <button type="button" className="btn-black-sm" onClick={() => saveNow(() => { setTab(pendingTab); setPendingTab(null); })}>Save &amp; switch</button>
            </div>
          </div>
        </div>
      )}

      {addUnavailOpen && (
        <div className="modal-backdrop">
          <div className="mini-modal" role="dialog" aria-label="Add unavailable days">
            <h3>Add unavailable days</h3>
            <label className="field-label" htmlFor="unavail-label">Dates</label>
            <input id="unavail-label" className="text-input light" placeholder="e.g. OCT 20–22" value={unavailLabel} onChange={(e) => setUnavailLabel(e.target.value)} />
            <label className="field-label" htmlFor="unavail-reason">Reason</label>
            <input id="unavail-reason" className="text-input light" placeholder="Travelling / Unavailable all day" value={unavailReason} onChange={(e) => setUnavailReason(e.target.value)} />
            <div className="mini-modal-actions">
              <button type="button" className="link-btn dark" onClick={() => setAddUnavailOpen(false)}>Cancel</button>
              <button type="button" className="btn-black-sm" disabled={!unavailLabel.trim()} onClick={() => {
                setDraft((d) => ({ ...d, unavailable: [...d.unavailable, { id: `u${Date.now()}`, label: unavailLabel.trim().toUpperCase(), reason: unavailReason.trim() || 'Unavailable all day' }] }));
                setUnavailLabel(''); setUnavailReason(''); setAddUnavailOpen(false);
              }}>Add days</button>
            </div>
          </div>
        </div>
      )}

      {copyDay !== null && (
        <div className="modal-backdrop">
          <div className="mini-modal" role="dialog" aria-label="Copy hours">
            <h3>Copy {draft.weekly[copyDay].day}'s hours to…</h3>
            {draft.weekly.map((row, i) => {
              if (i === copyDay) return null;
              const match = row.enabled && sameRanges(row.ranges, draft.weekly[copyDay].ranges);
              return (
                <div key={row.day} className="copy-row">
                  <span>{row.day}{match ? <span className="muted"> — hours already match</span> : null}</span>
                  <button type="button" className="btn-outline small" disabled={match} onClick={() => { doCopy(copyDay, i); flash(`Copied to ${row.day}`); }}>{match ? 'Already copied' : 'Copy'}</button>
                </div>
              );
            })}
            <div className="mini-modal-actions">
              <button type="button" className="link-btn dark" onClick={() => setCopyDay(null)}>Done</button>
              <button type="button" className="btn-black-sm" onClick={() => { draft.weekly.forEach((row, i) => { if (i !== copyDay && !(row.enabled && sameRanges(row.ranges, draft.weekly[copyDay].ranges))) doCopy(copyDay, i); }); setCopyDay(null); flash('Copied to all other days'); }}>Copy to all</button>
            </div>
          </div>
        </div>
      )}

      {callModal && (
        <div className="modal-backdrop">
          <div className="mini-modal center" role="dialog" aria-label="Call started">
            <div className="call-avatar">{callModal.fan.split(' ').map((w) => w[0]).join('')}</div>
            <h3>Call started</h3>
            <p>You're on a call with {callModal.fan} · {callModal.duration} min</p>
            <button type="button" className="btn-end" onClick={() => { setCallModal(null); flash('Call ended'); }}>End call</button>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">✓ {toast}</div>}
    </div>
  );
}
