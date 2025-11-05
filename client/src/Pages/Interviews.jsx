import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/AuthContext';
import axios from 'axios';
import './Interviews.css';

const Interviews = () => {
  const [activeTab, setActiveTab] = useState('schedule');
  const [interviews, setInterviews] = useState([]);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [scheduleData, setScheduleData] = useState({
    type: 'ai',
    category: 'fullstack',
    difficulty: 'medium',
    scheduledAt: '',
    duration: 60,
    title: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const res = await axios.get('/api/interviews/my-interviews');
      setInterviews(res.data);
    } catch (error) {
      console.error('Error fetching interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/interviews/schedule', scheduleData);
      setShowScheduleForm(false);
      fetchInterviews();
      // Reset form
      setScheduleData({
        type: 'ai',
        category: 'fullstack',
        difficulty: 'medium',
        scheduledAt: '',
        duration: 60,
        title: ''
      });
    } catch (error) {
      console.error('Error scheduling interview:', error);
    }
  };

  const startInterview = (interviewId) => {
    // Navigate to interview room
    window.location.href = `/interview/${interviewId}`;
  };

  const cancelInterview = async (interviewId) => {
    if (window.confirm('Are you sure you want to cancel this interview?')) {
      try {
        await axios.put(`/api/interviews/${interviewId}/cancel`);
        fetchInterviews();
      } catch (error) {
        console.error('Error canceling interview:', error);
      }
    }
  };

  const joinPeerInterview = async () => {
    try {
      const res = await axios.post('/api/peer/find', {
        category: 'fullstack',
        difficulty: 'medium'
      });
      
      if (res.data.match) {
        // Navigate to peer interview room
        window.location.href = `/interview/peer/${res.data.match.roomId}`;
      } else {
        alert('Searching for a peer... We will notify you when a match is found.');
      }
    } catch (error) {
      console.error('Error finding peer:', error);
    }
  };

  const getInterviewTypeIcon = (type) => {
    switch (type) {
      case 'ai': return '🤖';
      case 'peer': return '👥';
      case 'mock': return '🎤';
      default: return '🎯';
    }
  };

  const getInterviewTypeText = (type) => {
    switch (type) {
      case 'ai': return 'AI Interview';
      case 'peer': return 'Peer Interview';
      case 'mock': return 'Live Mock';
      default: return type;
    }
  };

  const upcomingInterviews = interviews.filter(i => 
    i.status === 'scheduled' && new Date(i.scheduledAt) > new Date()
  );
  
  const completedInterviews = interviews.filter(i => 
    i.status === 'completed'
  );

  return (
    <div className="interviews-page">
      {/* Header */}
      <div className="interviews-header">
        <div className="header-content">
          <h1>Mock Interviews 🎤</h1>
          <p>Practice with AI, peers, or expert mentors to ace your real interviews</p>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-number">{upcomingInterviews.length}</span>
            <span className="stat-label">Upcoming</span>
          </div>
          <div className="stat">
            <span className="stat-number">{completedInterviews.length}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-grid">
        <div className="quick-action ai-interview">
          <div className="action-icon">🤖</div>
          <div className="action-content">
            <h3>AI Interview</h3>
            <p>Practice with our intelligent AI interviewer</p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowScheduleForm(true)}
          >
            Start Now
          </button>
        </div>

        <div className="quick-action peer-interview">
          <div className="action-icon">👥</div>
          <div className="action-content">
            <h3>Peer Practice</h3>
            <p>Connect with other students for mutual practice</p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={joinPeerInterview}
          >
            Find Partner
          </button>
        </div>

        <div className="quick-action quick-mock">
          <div className="action-icon">⚡</div>
          <div className="action-content">
            <h3>Quick Mock</h3>
            <p>15-min rapid fire technical interview</p>
          </div>
          <button className="btn btn-primary">
            Start Session
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="interviews-tabs">
        <button 
          className={`tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          📅 Schedule Interview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          ⏰ Upcoming ({upcomingInterviews.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
          onClick={() => setActiveTab('completed')}
        >
          ✅ Completed ({completedInterviews.length})
        </button>
      </div>

      {/* Schedule Form Modal */}
      {showScheduleForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Schedule Mock Interview</h2>
              <button 
                className="close-btn"
                onClick={() => setShowScheduleForm(false)}
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleScheduleInterview}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Interview Type</label>
                  <select 
                    value={scheduleData.type}
                    onChange={(e) => setScheduleData({...scheduleData, type: e.target.value})}
                  >
                    <option value="ai">🤖 AI Interview</option>
                    <option value="mock">🎤 Live Mock Interview</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select 
                    value={scheduleData.category}
                    onChange={(e) => setScheduleData({...scheduleData, category: e.target.value})}
                  >
                    <option value="fullstack">Full Stack Development</option>
                    <option value="frontend">Frontend Development</option>
                    <option value="backend">Backend Development</option>
                    <option value="dsa">Data Structures & Algorithms</option>
                    <option value="system">System Design</option>
                    <option value="behavioral">HR & Behavioral</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Difficulty Level</label>
                  <select 
                    value={scheduleData.difficulty}
                    onChange={(e) => setScheduleData({...scheduleData, difficulty: e.target.value})}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Duration</label>
                  <select 
                    value={scheduleData.duration}
                    onChange={(e) => setScheduleData({...scheduleData, duration: parseInt(e.target.value)})}
                  >
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>Interview Title</label>
                  <input
                    type="text"
                    value={scheduleData.title}
                    onChange={(e) => setScheduleData({...scheduleData, title: e.target.value})}
                    placeholder="e.g., Google SDE Practice, Amazon System Design"
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Schedule Date & Time</label>
                  <input
                    type="datetime-local"
                    value={scheduleData.scheduledAt}
                    onChange={(e) => setScheduleData({...scheduleData, scheduledAt: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-outline"
                  onClick={() => setShowScheduleForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Schedule Interview
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="interviews-content">
        {activeTab === 'schedule' && (
          <div className="schedule-tab">
            <div className="interview-types">
              <h2>Choose Interview Type</h2>
              <div className="types-grid">
                <div className="type-card">
                  <div className="type-icon">🤖</div>
                  <h3>AI Interview</h3>
                  <p>Practice with our intelligent AI that adapts to your skill level</p>
                  <ul className="type-features">
                    <li>✅ Available 24/7</li>
                    <li>✅ Instant feedback</li>
                    <li>✅ Multiple categories</li>
                    <li>✅ Progress tracking</li>
                  </ul>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setShowScheduleForm(true)}
                  >
                    Schedule AI Interview
                  </button>
                </div>

                <div className="type-card">
                  <div className="type-icon">👥</div>
                  <h3>Peer Interview</h3>
                  <p>Practice with other students and give mutual feedback</p>
                  <ul className="type-features">
                    <li>✅ Real human interaction</li>
                    <li>✅ Mutual learning</li>
                    <li>✅ Flexible timing</li>
                    <li>✅ Community building</li>
                  </ul>
                  <button 
                    className="btn btn-primary"
                    onClick={joinPeerInterview}
                  >
                    Find Peer Now
                  </button>
                </div>

                <div className="type-card">
                  <div className="type-icon">🎤</div>
                  <h3>Expert Mock</h3>
                  <p>Get interviewed by industry experts and mentors</p>
                  <ul className="type-features">
                    <li>✅ Industry experts</li>
                    <li>✅ Detailed feedback</li>
                    <li>✅ Real-world scenarios</li>
                    <li>✅ Career guidance</li>
                  </ul>
                  <button className="btn btn-outline">
                    Coming Soon
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'upcoming' && (
          <div className="upcoming-tab">
            <h2>Upcoming Interviews</h2>
            {upcomingInterviews.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📅</div>
                <h3>No upcoming interviews</h3>
                <p>Schedule your first mock interview to get started!</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowScheduleForm(true)}
                >
                  Schedule Interview
                </button>
              </div>
            ) : (
              <div className="interviews-list">
                {upcomingInterviews.map(interview => (
                  <div key={interview._id} className="interview-card">
                    <div className="card-header">
                      <div className="interview-type">
                        <span className="type-icon">
                          {getInterviewTypeIcon(interview.type)}
                        </span>
                        <span>{getInterviewTypeText(interview.type)}</span>
                      </div>
                      <span className={`status ${interview.status}`}>
                        {interview.status}
                      </span>
                    </div>
                    
                    <div className="card-content">
                      <h3>{interview.title || `${interview.category} Interview`}</h3>
                      <div className="interview-meta">
                        <span className="category">{interview.category}</span>
                        <span className="difficulty">{interview.difficulty}</span>
                        <span className="duration">{interview.duration} mins</span>
                      </div>
                      <p className="scheduled-time">
                        🗓️ {new Date(interview.scheduledAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="card-actions">
                      <button 
                        className="btn btn-primary"
                        onClick={() => startInterview(interview._id)}
                      >
                        Join Interview
                      </button>
                      <button 
                        className="btn btn-outline"
                        onClick={() => cancelInterview(interview._id)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'completed' && (
          <div className="completed-tab">
            <h2>Completed Interviews</h2>
            {completedInterviews.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <h3>No completed interviews</h3>
                <p>Complete your first interview to see results here</p>
              </div>
            ) : (
              <div className="interviews-list">
                {completedInterviews.map(interview => (
                  <div key={interview._id} className="interview-card completed">
                    <div className="card-header">
                      <div className="interview-type">
                        <span className="type-icon">
                          {getInterviewTypeIcon(interview.type)}
                        </span>
                        <span>{getInterviewTypeText(interview.type)}</span>
                      </div>
                      {interview.result && (
                        <div className="score-badge">
                          {interview.result.score}%
                        </div>
                      )}
                    </div>
                    
                    <div className="card-content">
                      <h3>{interview.title || `${interview.category} Interview`}</h3>
                      <div className="interview-meta">
                        <span className="category">{interview.category}</span>
                        <span className="difficulty">{interview.difficulty}</span>
                        <span className="duration">{interview.duration} mins</span>
                      </div>
                      <p className="completed-time">
                        ✅ Completed on {new Date(interview.completedAt).toLocaleDateString()}
                      </p>
                      
                      {interview.result && (
                        <div className="result-summary">
                          <div className="result-item">
                            <span>Correct Answers:</span>
                            <span>{interview.result.correctAnswers}/{interview.result.totalQuestions}</span>
                          </div>
                          <div className="result-item">
                            <span>Time Taken:</span>
                            <span>{interview.result.timeTaken} mins</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="card-actions">
                      <button className="btn btn-outline">
                        View Details
                      </button>
                      <button className="btn btn-primary">
                        Practice Again
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Interviews;