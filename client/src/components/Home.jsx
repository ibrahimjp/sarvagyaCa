import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CS_DATA } from '../data';

function Home({ user, onLogout }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    attempted: 0,
    correct: 0,
    pct: '0%'
  });

  useEffect(() => {
    updateStats();
  }, []);

  const updateStats = () => {
    const att = parseInt(localStorage.getItem('totalAttempted') || '0');
    const cor = parseInt(localStorage.getItem('totalCorrect') || '0');
    const pct = att > 0 ? Math.round((cor / att) * 100) + '%' : '0%';
    setStats({ attempted: att, correct: cor, pct });
  };

  const resetAll = () => {
    if (confirm('Are you sure you want to reset all progress?')) {
      localStorage.clear();
      // Keep user login
      localStorage.setItem('token', localStorage.getItem('token') || '');
      localStorage.setItem('user', JSON.stringify(user));
      updateStats();
      window.location.reload();
    }
  };

  return (
    <div>
      <nav>
        <div className="nav-logo"><span>📚</span> CA Audit Quiz</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="nav-stats">
            <div className="nav-stat"><strong>{stats.attempted}</strong>Attempted</div>
            <div className="nav-stat"><strong>{stats.correct}</strong>Correct</div>
            <div className="nav-stat"><strong>{stats.pct}</strong>Score</div>
          </div>
          <button onClick={onLogout} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Logout</button>
        </div>
      </nav>

      <div id="home">
        <div className="home-header">
          <h1>CA Inter – Audit MCQ Practice</h1>
          <p>Welcome, {user.name}! 50 Case Studies · 53 Individual MCQs</p>
        </div>

        <div className="overall-stats">
          <div className="stat-box"><div className="val">{stats.attempted}</div><div className="lbl">Attempted</div></div>
          <div className="stat-box"><div className="val">{stats.correct}</div><div className="lbl">Correct</div></div>
          <div className="stat-box"><div className="val">{stats.pct}</div><div className="lbl">Accuracy</div></div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <button className="btn-secondary" onClick={resetAll} style={{ fontSize: '0.82rem', padding: '8px 16px' }}>🔄 Reset All Progress</button>
        </div>

        <div className="section-title">Case Studies</div>
        <div className="cs-grid">
          {CS_DATA.map(cs => {
            const saved = JSON.parse(localStorage.getItem(`quiz_${cs.id}`) || '{}');
            const score = saved.score || 0;
            const total = cs.questions.length;
            const pct = Math.round((score / total) * 100);
            const colorClass = pct >= 70 ? 'green' : pct >= 40 ? 'amber' : 'red';
            
            return (
              <div key={cs.id} className="cs-card" onClick={() => navigate(`/quiz/${cs.id}`)}>
                <div className="cs-card-num">Scenario {cs.id}</div>
                <div className="cs-card-title">{cs.title}</div>
                <div className="cs-card-source">{cs.source}</div>
                <div className="cs-card-meta">
                  <div className="cs-card-qs">{total} Qs</div>
                  {saved.attempted && (
                    <div className={`cs-card-score ${colorClass}`}>{score}/{total}</div>
                  )}
                </div>
                {saved.attempted && (
                  <div className="cs-card-bar">
                    <div className={`cs-card-bar-fill ${colorClass}`} style={{ width: `${pct}%` }}></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Home;
