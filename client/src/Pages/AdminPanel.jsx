import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/AuthContext';
import axios from 'axios';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [questionForm, setQuestionForm] = useState({
    category: 'aptitude',
    type: 'mcq',
    difficulty: 'medium',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: ''
  });

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'dashboard') {
        const [usersRes, questionsRes, interviewsRes] = await Promise.all([
          axios.get('/api/users'),
          axios.get('/api/questions'),
          axios.get('/api/interviews/all')
        ]);
        setUsers(usersRes.data);
        setQuestions(questionsRes.data);
        setInterviews(interviewsRes.data);
        
        // Calculate stats
        setStats({
          totalUsers: usersRes.data.length,
          totalQuestions: questionsRes.data.length,
          totalInterviews: interviewsRes.data.length,
          activeToday: usersRes.data.filter(u => {
            const lastActive = new Date(u.lastLogin);
            const today = new Date();
            return lastActive.toDateString() === today.toDateString();
          }).length
        });
      }
      
      if (activeTab === 'questions') {
        const res = await axios.get('/api/questions');
        setQuestions(res.data);
      }
      
      if (activeTab === 'users') {
        const res = await axios.get('/api/users');
        setUsers(res.data);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/questions', questionForm);
      setShowQuestionForm(false);
      setQuestionForm({
        category: 'aptitude',
        type: 'mcq',
        difficulty: 'medium',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        explanation: ''
      });
      fetchAdminData();
    } catch (error) {
      console.error('Error adding question:', error);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await axios.delete(`/api/questions/${questionId}`);
        fetchAdminData();
      } catch (error) {
        console.error('Error deleting question:', error);
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/users/${userId}`);
        fetchAdminData();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading Admin Panel...</p>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      {/* Header */}
      <div className="admin-header">
        <h1>Admin Dashboard 🛠️</h1>
        <p>Manage users, questions, and platform content</p>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users ({users.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'questions' ? 'active' : ''}`}
          onClick={() => setActiveTab('questions')}
        >
          ❓ Questions ({questions.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'interviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('interviews')}
        >
          🎤 Interviews ({interviews.length})
        </button>
      </div>

      {/* Content */}
      <div className="admin-content">
        {activeTab === 'dashboard' && (
          <DashboardTab 
            stats={stats} 
            users={users}
            questions={questions}
            interviews={interviews}
          />
        )}

        {activeTab === 'users' && (
          <UsersTab 
            users={users}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {activeTab === 'questions' && (
          <QuestionsTab 
            questions={questions}
            showQuestionForm={showQuestionForm}
            setShowQuestionForm={setShowQuestionForm}
            questionForm={questionForm}
            setQuestionForm={setQuestionForm}
            onAddQuestion={handleAddQuestion}
            onDeleteQuestion={handleDeleteQuestion}
          />
        )}

        {activeTab === 'interviews' && (
          <InterviewsTab interviews={interviews} />
        )}
      </div>
    </div>
  );
};

// Dashboard Tab Component
const DashboardTab = ({ stats, users, questions, interviews }) => {
  return (
    <div className="dashboard-tab">
      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
            <span className="stat-subtext">{stats.activeToday} active today</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">❓</div>
          <div className="stat-info">
            <h3>{stats.totalQuestions}</h3>
            <p>Total Questions</p>
            <span className="stat-subtext">Across all categories</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🎤</div>
          <div className="stat-info">
            <h3>{stats.totalInterviews}</h3>
            <p>Total Interviews</p>
            <span className="stat-subtext">Mock sessions conducted</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-info">
            <h3>92%</h3>
            <p>Platform Uptime</p>
            <span className="stat-subtext">Last 30 days</span>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="activity-grid">
        <div className="activity-card">
          <h3>Recent Users</h3>
          <div className="users-list">
            {users.slice(0, 5).map(user => (
              <div key={user._id} className="user-item">
                <div className="user-avatar">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="user-info">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <span className={`user-role ${user.role}`}>
                  {user.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="activity-card">
          <h3>Recent Questions</h3>
          <div className="questions-list">
            {questions.slice(0, 5).map(question => (
              <div key={question._id} className="question-item">
                <div className="question-text">
                  {question.question.length > 60 
                    ? question.question.substring(0, 60) + '...' 
                    : question.question
                  }
                </div>
                <div className="question-meta">
                  <span className={`category ${question.category}`}>
                    {question.category}
                  </span>
                  <span className={`difficulty ${question.difficulty}`}>
                    {question.difficulty}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="btn btn-primary">
            Add New Question
          </button>
          <button className="btn btn-outline">
            View All Users
          </button>
          <button className="btn btn-outline">
            System Settings
          </button>
        </div>
      </div>
    </div>
  );
};

// Users Tab Component
const UsersTab = ({ users, onDeleteUser }) => {
  return (
    <div className="users-tab">
      <div className="tab-header">
        <h2>User Management</h2>
        <div className="header-actions">
          <button className="btn btn-primary">
            Export Users
          </button>
        </div>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Progress</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>
                  <div className="user-cell">
                    <div className="user-avatar">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <strong>{user.name}</strong>
                    </div>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <div className="progress-cell">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${user.progress?.averageScore || 0}%` }}
                      ></div>
                    </div>
                    <span>{user.progress?.averageScore || 0}%</span>
                  </div>
                </td>
                <td>
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-sm btn-outline">
                      View
                    </button>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => onDeleteUser(user._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Questions Tab Component
const QuestionsTab = ({ 
  questions, 
  showQuestionForm, 
  setShowQuestionForm, 
  questionForm, 
  setQuestionForm, 
  onAddQuestion, 
  onDeleteQuestion 
}) => {
  return (
    <div className="questions-tab">
      <div className="tab-header">
        <h2>Question Bank</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowQuestionForm(true)}
        >
          Add New Question
        </button>
      </div>

      {/* Question Form */}
      {showQuestionForm && (
        <div className="question-form-card">
          <h3>Add New Question</h3>
          <form onSubmit={onAddQuestion}>
            <div className="form-grid">
              <div className="form-group">
                <label>Category</label>
                <select 
                  value={questionForm.category}
                  onChange={(e) => setQuestionForm({...questionForm, category: e.target.value})}
                >
                  <option value="aptitude">Aptitude</option>
                  <option value="coding">Coding</option>
                  <option value="behavioral">Behavioral</option>
                  <option value="hr">HR</option>
                </select>
              </div>

              <div className="form-group">
                <label>Type</label>
                <select 
                  value={questionForm.type}
                  onChange={(e) => setQuestionForm({...questionForm, type: e.target.value})}
                >
                  <option value="mcq">Multiple Choice</option>
                  <option value="coding">Coding</option>
                  <option value="text">Text</option>
                </select>
              </div>

              <div className="form-group">
                <label>Difficulty</label>
                <select 
                  value={questionForm.difficulty}
                  onChange={(e) => setQuestionForm({...questionForm, difficulty: e.target.value})}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Question</label>
              <textarea 
                value={questionForm.question}
                onChange={(e) => setQuestionForm({...questionForm, question: e.target.value})}
                rows="3"
                required
              />
            </div>

            {questionForm.type === 'mcq' && (
              <>
                <div className="form-group">
                  <label>Options</label>
                  {questionForm.options.map((option, index) => (
                    <input
                      key={index}
                      type="text"
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...questionForm.options];
                        newOptions[index] = e.target.value;
                        setQuestionForm({...questionForm, options: newOptions});
                      }}
                      placeholder={`Option ${index + 1}`}
                      required
                    />
                  ))}
                </div>

                <div className="form-group">
                  <label>Correct Answer</label>
                  <select 
                    value={questionForm.correctAnswer}
                    onChange={(e) => setQuestionForm({...questionForm, correctAnswer: e.target.value})}
                  >
                    <option value="">Select correct option</option>
                    {questionForm.options.map((option, index) => (
                      option && (
                        <option key={index} value={option}>
                          Option {index + 1}: {option}
                        </option>
                      )
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label>Explanation</label>
              <textarea 
                value={questionForm.explanation}
                onChange={(e) => setQuestionForm({...questionForm, explanation: e.target.value})}
                rows="2"
              />
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-outline"
                onClick={() => setShowQuestionForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Add Question
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Questions List */}
      <div className="questions-list">
        {questions.map(question => (
          <div key={question._id} className="question-card">
            <div className="question-header">
              <h4>{question.question}</h4>
              <div className="question-meta">
                <span className={`category ${question.category}`}>
                  {question.category}
                </span>
                <span className={`difficulty ${question.difficulty}`}>
                  {question.difficulty}
                </span>
                <span className="type">{question.type}</span>
              </div>
            </div>
            
            {question.type === 'mcq' && question.options && (
              <div className="options-list">
                {question.options.map((option, index) => (
                  <div 
                    key={index} 
                    className={`option ${option === question.correctAnswer ? 'correct' : ''}`}
                  >
                    {String.fromCharCode(65 + index)}. {option}
                  </div>
                ))}
              </div>
            )}

            {question.explanation && (
              <div className="explanation">
                <strong>Explanation:</strong> {question.explanation}
              </div>
            )}

            <div className="question-actions">
              <button className="btn btn-sm btn-outline">
                Edit
              </button>
              <button 
                className="btn btn-sm btn-danger"
                onClick={() => onDeleteQuestion(question._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Interviews Tab Component
const InterviewsTab = ({ interviews }) => {
  return (
    <div className="interviews-tab">
      <div className="tab-header">
        <h2>Interview Sessions</h2>
      </div>

      <div className="interviews-list">
        {interviews.map(interview => (
          <div key={interview._id} className="interview-card">
            <div className="interview-header">
              <div className="interview-type">
                {interview.type === 'ai' && '🤖 AI Interview'}
                {interview.type === 'peer' && '👥 Peer Interview'}
                {interview.type === 'mock' && '🎤 Mock Interview'}
              </div>
              <span className={`status ${interview.status}`}>
                {interview.status}
              </span>
            </div>
            
            <div className="interview-details">
              <h4>{interview.user?.name || 'User'}</h4>
              <div className="interview-meta">
                <span className="category">{interview.category}</span>
                <span className="difficulty">{interview.difficulty}</span>
                <span className="duration">{interview.duration} mins</span>
              </div>
              
              {interview.scheduledAt && (
                <p className="scheduled-time">
                  🗓️ {new Date(interview.scheduledAt).toLocaleString()}
                </p>
              )}
              
              {interview.completedAt && (
                <p className="completed-time">
                  ✅ Completed on {new Date(interview.completedAt).toLocaleDateString()}
                </p>
              )}

              {interview.result && (
                <div className="result-info">
                  <div className="score">
                    Score: <strong>{interview.result.score}%</strong>
                  </div>
                  <div className="correct-answers">
                    Correct: {interview.result.correctAnswers}/{interview.result.totalQuestions}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPanel;