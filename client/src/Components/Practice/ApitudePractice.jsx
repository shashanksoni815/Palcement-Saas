import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
// import { useAuth } from '../../Context/AuthContext';
import axios from 'axios';
import './PracticeSession.css';

const AptitudePractice = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes
  const [testCompleted, setTestCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());

  useEffect(() => {
    fetchQuestions();
    startTimer();
  }, []);

  const fetchQuestions = async () => {
    try {
      // For demo, use sample questions if API fails
      const sampleQuestions = [
        {
          _id: '1',
          question: 'What is the time complexity of binary search algorithm?',
          options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'],
          correctAnswer: 'O(log n)',
          explanation: 'Binary search divides the search space in half each time.'
        },
        {
          _id: '2',
          question: 'If a train running at 72 km/hr crosses a pole in 67 seconds, what is the length of the train?',
          options: ['350 meters', '400 meters', '450 meters', '500 meters'],
          correctAnswer: '400 meters',
          explanation: 'Speed = 72 km/hr = 20 m/s, Length = Speed × Time = 20 × 20 = 400 meters'
        },
        {
          _id: '3',
          question: 'A number when divided by 6 leaves a remainder 3. When the square of the number is divided by 6, the remainder is:',
          options: ['0', '1', '2', '3'],
          correctAnswer: '3',
          explanation: 'Let number be 6k + 3. Its square = 36k² + 36k + 9 = 6(6k² + 6k + 1) + 3'
        }
      ];

      try {
        const res = await axios.get('/api/questions?category=aptitude&limit=5');
        setQuestions(res.data.length > 0 ? res.data : sampleQuestions);
      } catch (error) {
        setQuestions(sampleQuestions);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleAnswerSelect = (questionIndex, answer) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const handleFlagQuestion = (questionIndex) => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionIndex)) {
        newSet.delete(questionIndex);
      } else {
        newSet.add(questionIndex);
      }
      return newSet;
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmitTest = async () => {
    // Calculate score
    let correctAnswers = 0;
    questions.forEach((question, index) => {
      if (userAnswers[index] === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const finalScore = Math.round((correctAnswers / questions.length) * 100);
    setScore(finalScore);
    setTestCompleted(true);

    // Save results to backend
    try {
      await axios.post('/api/interviews', {
        type: 'mock',
        category: 'aptitude',
        difficulty: 'medium',
        status: 'completed',
        completedAt: new Date(),
        duration: 1800 - timeLeft,
        questions: questions.map((q, index) => ({
          question: q._id,
          userAnswer: userAnswers[index],
          isCorrect: userAnswers[index] === q.correctAnswer
        })),
        result: {
          totalQuestions: questions.length,
          correctAnswers,
          score: finalScore,
          timeTaken: Math.round((1800 - timeLeft) / 60)
        }
      });

      // Update user progress
      await axios.put('/api/users/progress', {
        aptitudeScore: finalScore
      });
    } catch (error) {
      console.error('Error saving results:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="practice-loading">
        <div className="loading-spinner"></div>
        <p>Loading Questions...</p>
      </div>
    );
  }

  if (testCompleted) {
    return (
      <div className="test-completed">
        <div className="result-card">
          <div className="result-header">
            <h2>Test Completed! 🎉</h2>
            <p>You've completed the aptitude test</p>
          </div>
          
          <div className="score-display">
            <div className="score-circle">
              <span className="score-value">{score}%</span>
              <div className="score-label">Final Score</div>
            </div>
          </div>

          <div className="result-details">
            <div className="detail-item">
              <span className="detail-label">Correct Answers:</span>
              <span className="detail-value">
                {Math.round((score / 100) * questions.length)}/{questions.length}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Time Taken:</span>
              <span className="detail-value">{Math.round((1800 - timeLeft) / 60)} minutes</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Accuracy:</span>
              <span className="detail-value">{score}%</span>
            </div>
          </div>

          <div className="result-actions">
            <button 
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Take Another Test
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => window.history.back()}
            >
              Back to Practice
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];

  return (
    <div className="practice-session">
      {/* Header */}
      <div className="session-header">
        <div className="test-info">
          <h2>Aptitude Practice Test</h2>
          <div className="test-meta">
            <span>Question {currentQuestion + 1} of {questions.length}</span>
            <span className="timer">
              ⏱️ {formatTime(timeLeft)}
            </span>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-outline btn-sm"
            onClick={handleSubmitTest}
          >
            Submit Test
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-bar">
        <div 
          className="progress-fill"
          style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
        ></div>
      </div>

      {/* Main Content */}
      <div className="session-content">
        {/* Question Navigation */}
        <div className="question-nav">
          <h3>Questions</h3>
          <div className="question-indicators">
            {questions.map((_, index) => (
              <button
                key={index}
                className={`indicator ${currentQuestion === index ? 'active' : ''} ${
                  userAnswers[index] ? 'answered' : ''
                } ${flaggedQuestions.has(index) ? 'flagged' : ''}`}
                onClick={() => setCurrentQuestion(index)}
              >
                {index + 1}
                {flaggedQuestions.has(index) && <span className="flag-icon">🚩</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Question Area */}
        <div className="question-area">
          <div className="question-card">
            <div className="question-header">
              <h3 className="question-text">{currentQ?.question}</h3>
              <button 
                className={`flag-btn ${flaggedQuestions.has(currentQuestion) ? 'flagged' : ''}`}
                onClick={() => handleFlagQuestion(currentQuestion)}
              >
                {flaggedQuestions.has(currentQuestion) ? '🚩 Flagged' : '🚩 Flag'}
              </button>
            </div>
            
            <div className="options-grid">
              {currentQ?.options.map((option, index) => (
                <label key={index} className="option-label">
                  <input
                    type="radio"
                    name={`question-${currentQuestion}`}
                    value={option}
                    checked={userAnswers[currentQuestion] === option}
                    onChange={() => handleAnswerSelect(currentQuestion, option)}
                  />
                  <span className="option-text">
                    <span className="option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>
                    {option}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="navigation-buttons">
            <button 
              className="btn btn-outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
            >
              ← Previous
            </button>
            
            <div className="nav-info">
              <span>Question {currentQuestion + 1} of {questions.length}</span>
            </div>

            {currentQuestion === questions.length - 1 ? (
              <button 
                className="btn btn-primary"
                onClick={handleSubmitTest}
              >
                Submit Test
              </button>
            ) : (
              <button 
                className="btn btn-primary"
                onClick={handleNext}
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AptitudePractice;