import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
import axios from 'axios';
import './BehavioralPractice.css';

const BehavioralPractice = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [recording, setRecording] = useState(false);
  const [analysis, setAnalysis] = useState({});
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBehavioralQuestions();
  }, []);

  const fetchBehavioralQuestions = async () => {
    try {
      const sampleQuestions = [
        {
          _id: '1',
          question: 'Tell me about a time you faced a conflict while working on a team. How did you handle it?',
          category: 'behavioral',
          type: 'text',
          difficulty: 'medium',
          explanation: 'Use the STAR method: Situation, Task, Action, Result. Focus on your communication and problem-solving skills.'
        },
        {
          _id: '2',
          question: 'Describe a situation where you had to meet a tight deadline. What was your approach?',
          category: 'behavioral',
          type: 'text',
          difficulty: 'medium',
          explanation: 'Discuss your time management, prioritization, and how you handled pressure.'
        },
        {
          _id: '3',
          question: 'Tell me about a time you failed and what you learned from it.',
          category: 'behavioral',
          type: 'text',
          difficulty: 'hard',
          explanation: 'Be honest about the failure but focus on the lessons learned and how you improved.'
        }
      ];

      try {
        const res = await axios.get('/api/behavioral/questions');
        setQuestions(res.data.length > 0 ? res.data : sampleQuestions);
      } catch (error) {
        setQuestions(sampleQuestions);
      }
    } catch (error) {
      console.error('Error fetching behavioral questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartRecording = () => {
    setRecording(true);
    // In a real app, this would start actual recording
    setTimeout(() => {
      setRecording(false);
    }, 30000); // Stop after 30 seconds for demo
  };

  const handleStopRecording = () => {
    setRecording(false);
  };

  const handleAnswerSubmit = async () => {
    const answer = userAnswers[currentQuestion] || '';
    
    // Simulate AI analysis
    const analysisResult = analyzeAnswer(answer);
    setAnalysis(analysisResult);
    setShowAnalysis(true);

    // Save to backend
    try {
      await axios.post('/api/behavioral/submit', {
        questionId: questions[currentQuestion]._id,
        answer: answer
      });

      // Update progress
      await axios.put('/api/users/progress', {
        behavioralScore: analysisResult.overallScore
      });
    } catch (error) {
      console.error('Error saving behavioral response:', error);
    }
  };

  const analyzeAnswer = (answer) => {
    const words = answer.split(' ');
    const starKeywords = ['situation', 'task', 'action', 'result'];
    let starScore = 0;

    starKeywords.forEach(keyword => {
      if (answer.toLowerCase().includes(keyword)) {
        starScore += 25;
      }
    });

    const wordCount = words.length;
    const clarity = Math.min(100, (wordCount > 100 ? 80 : 60) + Math.random() * 20);
    const structure = starScore;
    const relevance = Math.floor(Math.random() * 30) + 70;
    const confidence = Math.floor(Math.random() * 25) + 75;

    return {
      clarity,
      structure,
      relevance,
      confidence,
      overallScore: Math.round((clarity + structure + relevance + confidence) / 4),
      feedback: getFeedback(starScore, wordCount),
      improvements: [
        wordCount < 100 ? 'Provide more specific details' : '',
        starScore < 50 ? 'Use STAR method more effectively' : '',
        'Include quantifiable results when possible',
        'Focus on your specific role and contributions'
      ].filter(Boolean)
    };
  };

  const getFeedback = (starScore, wordCount) => {
    if (starScore >= 75 && wordCount >= 150) {
      return 'Excellent answer! You used the STAR method effectively and provided sufficient detail.';
    } else if (starScore >= 50 && wordCount >= 100) {
      return 'Good answer. Consider adding more specific details and quantifiable results.';
    } else {
      return 'Practice using the STAR method (Situation, Task, Action, Result) to structure your answers better.';
    }
  };

  const handleNextQuestion = () => {
    setShowAnalysis(false);
    setAnalysis({});
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  if (loading) {
    return (
      <div className="behavioral-loading">
        <div className="loading-spinner"></div>
        <p>Loading behavioral questions...</p>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];

  return (
    <div className="behavioral-practice">
      {/* Header */}
      <div className="behavioral-header">
        <div className="header-info">
          <h1>HR & Behavioral Practice</h1>
          <p>Practice answering common interview questions using the STAR method</p>
        </div>
        <div className="progress-info">
          Question {currentQuestion + 1} of {questions.length}
        </div>
      </div>

      <div className="behavioral-content">
        {/* Question Section */}
        <div className="question-section">
          <div className="question-card">
            <div className="question-header">
              <h2>{currentQ?.question}</h2>
              <span className="question-tip">💡 {currentQ?.explanation}</span>
            </div>

            {/* Answer Input */}
            <div className="answer-section">
              <textarea
                className="answer-input"
                value={userAnswers[currentQuestion] || ''}
                onChange={(e) => setUserAnswers(prev => ({
                  ...prev,
                  [currentQuestion]: e.target.value
                }))}
                placeholder="Type your answer here... Try to use the STAR method: Situation, Task, Action, Result"
                rows="8"
              />

              <div className="word-count">
                Words: {(userAnswers[currentQuestion] || '').split(/\s+/).filter(Boolean).length}
              </div>
            </div>

            {/* Recording Section */}
            <div className="recording-section">
              <h3>Practice Your Delivery</h3>
              <div className="recording-controls">
                {!recording ? (
                  <button 
                    className="btn btn-outline recording-btn"
                    onClick={handleStartRecording}
                  >
                    🎤 Start Recording (30s)
                  </button>
                ) : (
                  <button 
                    className="btn btn-primary recording-btn recording"
                    onClick={handleStopRecording}
                  >
                    ⏹️ Stop Recording
                  </button>
                )}
                <div className="recording-timer">
                  {recording && 'Recording... 30 seconds maximum'}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button 
                className="btn btn-primary"
                onClick={handleAnswerSubmit}
                disabled={!userAnswers[currentQuestion]}
              >
                Analyze My Answer
              </button>
              
              {currentQuestion < questions.length - 1 && (
                <button 
                  className="btn btn-outline"
                  onClick={handleNextQuestion}
                  disabled={!showAnalysis}
                >
                  Next Question →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Analysis Section */}
        {showAnalysis && (
          <div className="analysis-section">
            <div className="analysis-card">
              <h2>AI Analysis</h2>
              
              {/* Score Overview */}
              <div className="score-overview">
                <div className="overall-score">
                  <div className="score-circle">
                    <span className="score-value">{analysis.overallScore}%</span>
                    <span className="score-label">Overall</span>
                  </div>
                </div>
                
                <div className="score-breakdown">
                  <div className="score-item">
                    <span className="score-label">Clarity</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill clarity"
                        style={{ width: `${analysis.clarity}%` }}
                      ></div>
                    </div>
                    <span className="score-value">{analysis.clarity}%</span>
                  </div>
                  
                  <div className="score-item">
                    <span className="score-label">Structure</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill structure"
                        style={{ width: `${analysis.structure}%` }}
                      ></div>
                    </div>
                    <span className="score-value">{analysis.structure}%</span>
                  </div>
                  
                  <div className="score-item">
                    <span className="score-label">Relevance</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill relevance"
                        style={{ width: `${analysis.relevance}%` }}
                      ></div>
                    </div>
                    <span className="score-value">{analysis.relevance}%</span>
                  </div>
                  
                  <div className="score-item">
                    <span className="score-label">Confidence</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill confidence"
                        style={{ width: `${analysis.confidence}%` }}
                      ></div>
                    </div>
                    <span className="score-value">{analysis.confidence}%</span>
                  </div>
                </div>
              </div>

              {/* Feedback */}
              <div className="feedback-section">
                <h3>Feedback</h3>
                <div className="feedback-message">
                  {analysis.feedback}
                </div>
                
                <div className="improvements">
                  <h4>Areas for Improvement:</h4>
                  <ul>
                    {analysis.improvements?.map((improvement, index) => (
                      <li key={index}>{improvement}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* STAR Method Guide */}
              <div className="star-guide">
                <h3>STAR Method Guide</h3>
                <div className="star-steps">
                  <div className="star-step">
                    <span className="step-letter">S</span>
                    <div className="step-content">
                      <strong>Situation</strong>
                      <p>Describe the context and background</p>
                    </div>
                  </div>
                  <div className="star-step">
                    <span className="step-letter">T</span>
                    <div className="step-content">
                      <strong>Task</strong>
                      <p>Explain your responsibility or goal</p>
                    </div>
                  </div>
                  <div className="star-step">
                    <span className="step-letter">A</span>
                    <div className="step-content">
                      <strong>Action</strong>
                      <p>Describe the specific actions you took</p>
                    </div>
                  </div>
                  <div className="star-step">
                    <span className="step-letter">R</span>
                    <div className="step-content">
                      <strong>Result</strong>
                      <p>Share the outcomes and lessons learned</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BehavioralPractice;