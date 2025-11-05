import React, { useState, useEffect } from 'react';
// import { useAuth } from '../Context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';
import { useAuth } from '../../Context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalTests: 0,
    averageScore: 0,
    upcomingInterviews: 0,
    resumeScore: 0
  });
  const [recentTests, setRecentTests] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, testsRes, interviewsRes] = await Promise.all([
        axios.get('/api/users/stats'),
        axios.get('/api/interviews/recent'),
        axios.get('/api/interviews/my-interviews')
      ]);
      
      setStats(statsRes.data);
      setRecentTests(testsRes.data.slice(0, 3));
      
      // Filter upcoming interviews
      const upcoming = interviewsRes.data
        .filter(i => i.status === 'scheduled' && new Date(i.scheduledAt) > new Date())
        .slice(0, 2);
      setUpcomingInterviews(upcoming);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>Welcome back, {user?.name}! 👋</h1>
          <p>Ready to ace your next interview? Let's practice and improve your skills.</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary">
            <span>🎯</span>
            Start Quick Test
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>📊</div>
          <div className="stat-info">
            <h3>{stats.totalTests}</h3>
            <p>Total Tests Taken</p>
            <span className="stat-trend">+12% this month</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>⭐</div>
          <div className="stat-info">
            <h3>{stats.averageScore}%</h3>
            <p>Average Score</p>
            <span className="stat-trend">+5% improvement</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>🎯</div>
          <div className="stat-info">
            <h3>{stats.upcomingInterviews}</h3>
            <p>Upcoming Mocks</p>
            <span className="stat-trend">2 scheduled</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }} >📄</div>
          <div className="stat-info">
            <h3>{stats.resumeScore || '--'}%</h3>
            <p>Resume Score</p>
            <span className="stat-trend"  >Analyze your resume</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-content">
        {/* Left Column */}
        <div className="content-left">
          {/* Quick Actions */}
          <div className="quick-actions-section">
            <h2>Practice Rounds</h2>
            <div className="actions-grid">
              <Link to="/practice/aptitude" className="action-card aptitude">
                <div className="action-icon">📐</div>
                <div className="action-content">
                  <h3>Aptitude Test</h3>
                  <p>Quantitative, Logical, Verbal</p>
                  <span className="action-meta">20 questions • 30 mins</span>
                </div>
                <div className="action-badge">Start</div>
              </Link>
              
              <Link to="/practice/coding" className="action-card coding">
                <div className="action-icon">💻</div>
                <div className="action-content">
                  <h3>Coding Challenge</h3>
                  <p>DSA, Problem Solving</p>
                  <span className="action-meta">3 problems • 60 mins</span>
                </div>
                <div className="action-badge">Start</div>
              </Link>
              
              <Link to="/practice/behavioral" className="action-card behavioral">
                <div className="action-icon">👥</div>
                <div className="action-content">
                  <h3>HR & Behavioral</h3>
                  <p>STAR Method, Scenarios</p>
                  <span className="action-meta">10 questions • 45 mins</span>
                </div>
                <div className="action-badge">Start</div>
              </Link>
              
              <Link to="/interviews" className="action-card mock">
                <div className="action-icon">🎤</div>
                <div className="action-content">
                  <h3>Mock Interview</h3>
                  <p>AI or Peer-to-Peer</p>
                  <span className="action-meta">Schedule session</span>
                </div>
                <div className="action-badge">Schedule</div>
              </Link>
            </div>
          </div>

          {/* Recent Tests */}
          <div className="recent-tests-section">
            <div className="section-header">
              <h2>Recent Tests</h2>
              <Link to="/tests" className="view-all">View All</Link>
            </div>
            <div className="tests-list">
              {recentTests.length > 0 ? (
                recentTests.map(test => (
                  <div key={test._id} className="test-item">
                    <div className="test-icon">
                      {test.category === 'aptitude' && '📐'}
                      {test.category === 'coding' && '💻'}
                      {test.category === 'behavioral' && '👥'}
                    </div>
                    <div className="test-info">
                      <h4>{test.category} - {test.difficulty}</h4>
                      <div className="test-meta">
                        <span>{new Date(test.completedAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{test.result?.timeTaken || 0} mins</span>
                      </div>
                    </div>
                    <div className={`test-score ${getScoreClass(test.result?.score)}`}>
                      {test.result?.score}%
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>No tests taken yet</p>
                  <p className="empty-subtitle">Start practicing to see your results here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="content-right">
          {/* Upcoming Interviews */}
          <div className="upcoming-interviews">
            <h2>Upcoming Interviews</h2>
            <div className="interviews-list">
              {upcomingInterviews.length > 0 ? (
                upcomingInterviews.map(interview => (
                  <div key={interview._id} className="interview-item">
                    <div className="interview-type">
                      {interview.type === 'ai' && '🤖 AI Interview'}
                      {interview.type === 'peer' && '👥 Peer Interview'}
                      {interview.type === 'mock' && '🎤 Live Mock'}
                    </div>
                    <div className="interview-details">
                      <h4>{interview.category}</h4>
                      <p>{new Date(interview.scheduledAt).toLocaleString()}</p>
                    </div>
                    <button className="btn btn-outline btn-sm">
                      Join
                    </button>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>No upcoming interviews</p>
                  <Link to="/interviews" className="btn btn-primary btn-sm">
                    Schedule One
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Progress Overview */}
          <div className="progress-overview">
            <h2>Your Progress</h2>
            <div className="progress-bars">
              <div className="progress-item">
                <div className="progress-label">
                  <span>Aptitude</span>
                  <span>{user?.progress?.aptitudeScore || 0}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill aptitude"
                    style={{ width: `${user?.progress?.aptitudeScore || 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="progress-item">
                <div className="progress-label">
                  <span>Coding</span>
                  <span>{user?.progress?.codingScore || 0}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill coding"
                    style={{ width: `${user?.progress?.codingScore || 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="progress-item">
                <div className="progress-label">
                  <span>Behavioral</span>
                  <span>{user?.progress?.behavioralScore || 0}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill behavioral"
                    style={{ width: `${user?.progress?.behavioralScore || 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tips */}
          <div className="quick-tips">
            <h2>Quick Tips</h2>
            <div className="tips-list">
              <div className="tip-item">
                <span className="tip-icon">💡</span>
                <span>Practice daily for 30 minutes</span>
              </div>
              <div className="tip-item">
                <span className="tip-icon">🎯</span>
                <span>Focus on your weak areas</span>
              </div>
              <div className="tip-item">
                <span className="tip-icon">📚</span>
                <span>Review solutions thoroughly</span>
              </div>
              <div className="tip-item">
                <span className="tip-icon">⏱️</span>
                <span>Improve time management</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function
const getScoreClass = (score) => {
  if (score >= 80) return 'high';
  if (score >= 60) return 'medium';
  return 'low';
};

export default Dashboard;