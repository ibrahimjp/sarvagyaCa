import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CS_DATA } from '../data';

function QuizView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const quiz = CS_DATA.find(q => q.id === parseInt(id));

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [paraExpanded, setParaExpanded] = useState(true);

  if (!quiz) return <div>Quiz not found</div>;

  const currentQ = quiz.questions[currentIdx];
  const progress = ((currentIdx) / quiz.questions.length) * 100;

  const handleOptionClick = (idx) => {
    if (showResult) return;
    setSelectedOpt(idx);
    setShowResult(true);
    
    const isCorrect = idx === currentQ.answer;
    if (isCorrect) setScore(s => s + 1);

    // Update global stats
    const att = parseInt(localStorage.getItem('totalAttempted') || '0') + 1;
    localStorage.setItem('totalAttempted', att);
    if (isCorrect) {
      const cor = parseInt(localStorage.getItem('totalCorrect') || '0') + 1;
      localStorage.setItem('totalCorrect', cor);
    }
  };

  const nextQuestion = () => {
    if (currentIdx < quiz.questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setShowResult(false);
      setSelectedOpt(null);
    } else {
      setIsCompleted(true);
      // Save quiz progress
      localStorage.setItem(`quiz_${quiz.id}`, JSON.stringify({
        attempted: true,
        score: score + (selectedOpt === currentQ.answer ? 1 : 0),
        total: quiz.questions.length
      }));
    }
  };

  if (isCompleted) {
    const finalScore = score;
    const total = quiz.questions.length;
    const pct = Math.round((finalScore / total) * 100);
    return (
      <div id="quiz-view" style={{ display: 'block' }}>
        <div className="completion-card">
          <div className="completion-stars">🏆</div>
          <div className="completion-score">{finalScore}/{total}</div>
          <div className="completion-sub">You scored {pct}% in {quiz.title}</div>
          <div className="completion-actions">
            <button className="btn-primary" onClick={() => navigate('/')}>Back to Home</button>
            <button className="btn-secondary" onClick={() => window.location.reload()}>Retry Quiz</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="quiz-view" style={{ display: 'block' }}>
      <div className="quiz-header">
        <button className="back-btn" onClick={() => navigate('/')}>← Back</button>
        <div className="quiz-title-bar">
          <h2>{quiz.title}</h2>
          <p>{quiz.source}</p>
        </div>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <div id="quiz-content">
        {quiz.paragraph && (
          <>
            <button className="para-toggle-btn" onClick={() => setParaExpanded(!paraExpanded)}>
              <span>📖 Case Scenario Text</span>
              <span>{paraExpanded ? '▲' : '▼'}</span>
            </button>
            {paraExpanded && <div className="para-card">{quiz.paragraph}</div>}
          </>
        )}

        <div className="question-card">
          <div className="q-num">Question {currentIdx + 1} of {quiz.questions.length}</div>
          <div className="q-text">{currentQ.q}</div>
          <div className="options">
            {currentQ.options.map((opt, idx) => {
              let className = "option-btn";
              if (showResult) {
                if (idx === currentQ.answer) className += " correct";
                else if (idx === selectedOpt) className += " wrong";
              }
              return (
                <button 
                  key={idx} 
                  className={className}
                  onClick={() => handleOptionClick(idx)}
                  disabled={showResult}
                >
                  <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {showResult && (
            <div className={`result-box ${selectedOpt === currentQ.answer ? 'correct-result' : 'wrong-result'}`}>
              <div className="result-title">
                {selectedOpt === currentQ.answer ? '✅ Correct Answer!' : '❌ Incorrect'}
              </div>
              <div className="reason">
                <strong>Explanation:</strong> {currentQ.reason}
              </div>
              <button className="next-btn" style={{ display: 'block' }} onClick={nextQuestion}>
                {currentIdx < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuizView;
