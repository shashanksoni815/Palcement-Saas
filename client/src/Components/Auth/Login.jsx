import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
import { useAuth } from '../../Context/AuthContext';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const { email, password } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData);
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo">
            <span className="logo-icon">🚀</span>
            <span className="logo-text">ProgDash</span>
          </div>
          <h1>Welcome back!</h1>
          <p>Sign in to continue your placement preparation</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        
        <form onSubmit={onSubmit} className="auth-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={onChange}
              placeholder="Enter your email"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={onChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="form-options">
            <label className="checkbox">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-link">
              Forgot password?
            </Link>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register" className="link">Sign up now</Link>
          </p>
        </div>

        <div className="demo-accounts">
          <div className="demo-header">Demo Accounts:</div>
          <div className="demo-account">
            <strong>Student:</strong> student@demo.com / demo123
          </div>
          <div className="demo-account">
            <strong>Admin:</strong> admin@demo.com / admin123
          </div>
        </div>
      </div>

      <div className="auth-background">
        <div className="background-content">
          <h2>Ace Your Dream Job Interview</h2>
          <p>Practice with AI-powered mock interviews, coding challenges, and aptitude tests used by top companies.</p>
          <div className="features-list">
            <div className="feature">
              <span className="feature-icon">🎯</span>
              <span>Company-specific Preparation</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🤖</span>
              <span>AI Interview Simulations</span>
            </div>
            <div className="feature">
              <span className="feature-icon">📊</span>
              <span>Detailed Performance Analytics</span>
            </div>
            <div className="feature">
              <span className="feature-icon">👥</span>
              <span>Peer-to-Peer Practice</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;