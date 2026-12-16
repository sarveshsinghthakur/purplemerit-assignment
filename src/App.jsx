import React, { useState } from 'react';
import AuthFlow from './Auth.jsx';
import Dashboard from './Dashboard.jsx';

export default function App() {
  const [profile, setProfile] = useState(null);

  if (profile) {
    return <Dashboard profile={profile} onLogout={() => setProfile(null)} />;
  }

  return (
    <div className="landing">
      <header className="landing-topbar">
        <span className="landing-logo"><span className="logo-box">■</span> Creators.app</span>
        <span className="landing-nav"><span>For fans</span><span>For creators</span><span>Pricing</span></span>
      </header>
      <div className="landing-bg" aria-hidden="true">
        <h1 className="landing-headline">Lo-Fi Dummy Headline Goes Here</h1>
        <div className="landing-placeholder" />
        <p className="landing-placeholder-text">Creators.app — sell one-to-one calls to your fans.</p>
      </div>
      <div className="auth-overlay">
        <AuthFlow onDone={setProfile} />
      </div>
    </div>
  );
}
