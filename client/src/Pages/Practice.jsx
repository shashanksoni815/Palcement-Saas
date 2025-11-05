import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Practice.css';

const Practice = () => {
  const [activeCategory, setActiveCategory] = useState('all');

  const practiceCategories = [
    {
      id: 'aptitude',
      title: 'Aptitude Tests',
      icon: '📐',
      description: 'Quantitative, Logical Reasoning, Verbal Ability',
      difficulty: 'Beginner to Advanced',
      questions: '500+ questions',
      color: 'linear-gradient(135deg, #667eea, #764ba2)'
    },
    {
      id: 'coding',
      title: 'Coding Challenges',
      icon: '💻',
      description: 'Data Structures, Algorithms, Problem Solving',
      difficulty: 'Easy to Hard',
      questions: '300+ problems',
      color: 'linear-gradient(135deg, #4ecdc4, #44a08d)'
    },
    {
      id: 'behavioral',
      title: 'HR & Behavioral',
      icon: '👥',
      description: 'STAR Method, Scenario-based Questions',
      difficulty: 'All levels',
      questions: '200+ questions',
      color: 'linear-gradient(135deg, #ff6b6b, #ee5a52)'
    },
    {
      id: 'system-design',
      title: 'System Design',
      icon: '🏗️',
      description: 'Architecture, Scalability, Design Patterns',
      difficulty: 'Intermediate to Advanced',
      questions: '50+ scenarios',
      color: 'linear-gradient(135deg, #ffd93d, #ff9c3d)'
    },
    {
      id: 'company-specific',
      title: 'Company Specific',
      icon: '🏢',
      description: 'Google, Amazon, Microsoft, Meta preparation',
      difficulty: 'Varies by company',
      questions: 'Company-wise sets',
      color: 'linear-gradient(135deg, #a8e6cf, #56ab91)'
    },
    {
      id: 'mock-interviews',
      title: 'Mock Interviews',
      icon: '🎤',
      description: 'AI-powered and peer-to-peer interviews',
      difficulty: 'Realistic simulation',
      questions: 'Customized sessions',
      color: 'linear-gradient(135deg, #a29bfe, #6c5ce7)'
    }
  ];

  const filteredCategories = activeCategory === 'all' 
    ? practiceCategories 
    : practiceCategories.filter(cat => cat.id === activeCategory);

  return (
    <div className="practice-page">
      {/* Header */}
      <div className="practice-header">
        <div className="header-content">
          <h1>Practice & Improve 🚀</h1>
          <p>Choose your practice area and start preparing for your dream job</p>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-number">1,000+</span>
            <span className="stat-label">Questions</span>
          </div>
          <div className="stat">
            <span className="stat-number">50+</span>
            <span className="stat-label">Companies</span>
          </div>
          <div className="stat">
            <span className="stat-number">24/7</span>
            <span className="stat-label">Available</span>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="category-filters">
        <button 
          className={`filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          All Categories
        </button>
        <button 
          className={`filter-btn ${activeCategory === 'aptitude' ? 'active' : ''}`}
          onClick={() => setActiveCategory('aptitude')}
        >
          📐 Aptitude
        </button>
        <button 
          className={`filter-btn ${activeCategory === 'coding' ? 'active' : ''}`}
          onClick={() => setActiveCategory('coding')}
        >
          💻 Coding
        </button>
        <button 
          className={`filter-btn ${activeCategory === 'behavioral' ? 'active' : ''}`}
          onClick={() => setActiveCategory('behavioral')}
        >
          👥 Behavioral
        </button>
        <button 
          className={`filter-btn ${activeCategory === 'mock-interviews' ? 'active' : ''}`}
          onClick={() => setActiveCategory('mock-interviews')}
        >
          🎤 Mock Interviews
        </button>
      </div>

      {/* Practice Grid */}
      <div className="practice-grid">
        {filteredCategories.map(category => (
          <div 
            key={category.id} 
            className="practice-card"
            style={{ '--card-color': category.color }}
          >
            <div className="card-header">
              <div className="card-icon">{category.icon}</div>
              <div className="card-badge">{category.difficulty}</div>
            </div>
            
            <div className="card-content">
              <h3>{category.title}</h3>
              <p>{category.description}</p>
              
              <div className="card-features">
                <span className="feature">
                  <span className="feature-icon">📊</span>
                  {category.questions}
                </span>
                <span className="feature">
                  <span className="feature-icon">⏱️</span>
                  Timed Tests
                </span>
              </div>
            </div>

            <div className="card-actions">
              <Link 
                to={`/practice/${category.id}`} 
                className="btn btn-primary btn-full"
              >
                Start Practice
              </Link>
              {category.id === 'mock-interviews' && (
                <Link 
                  to="/interviews/schedule" 
                  className="btn btn-outline btn-full"
                >
                  Schedule Interview
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Practice Section */}
      <div className="quick-practice">
        <h2>Quick Practice Sessions</h2>
        <div className="quick-sessions">
          <div className="quick-session">
            <div className="session-icon">⚡</div>
            <div className="session-info">
              <h4>15-min Aptitude Sprint</h4>
              <p>10 quick questions to test your speed</p>
            </div>
            <button className="btn btn-primary btn-sm">Start</button>
          </div>
          
          <div className="quick-session">
            <div className="session-icon">🔥</div>
            <div className="session-info">
              <h4>Coding Warm-up</h4>
              <p>3 easy problems to get started</p>
            </div>
            <button className="btn btn-primary btn-sm">Start</button>
          </div>
          
          <div className="quick-session">
            <div className="session-icon">🎯</div>
            <div className="session-info">
              <h4>Behavioral Quick Fire</h4>
              <p>5 common HR questions</p>
            </div>
            <button className="btn btn-primary btn-sm">Start</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Practice;