import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
import { useAuth } from '../../Context/AuthContext';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    branch: '',
    graduationYear: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const { name, email, password, confirmPassword, college, branch, graduationYear, phone } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);

    const userData = {
      name,
      email,
      password,
      profile: {
        college,
        branch,
        graduationYear: graduationYear ? parseInt(graduationYear) : undefined,
        phone
      }
    };

    const result = await register(userData);
    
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
          <h1>Create your account</h1>
          <p>Start your journey to landing your dream job</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        
        <form onSubmit={onSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={name}
              onChange={onChange}
              placeholder="Enter your full name"
              required
            />
          </div>
          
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

          <div className="form-row">
            <div className="form-group">
              <label>College/University</label>
              <input
                type="text"
                name="college"
                value={college}
                onChange={onChange}
                placeholder="Your college"
              />
            </div>
            
            <div className="form-group">
              <label>Branch</label>
              <input
                type="text"
                name="branch"
                value={branch}
                onChange={onChange}
                placeholder="Your branch"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Graduation Year</label>
              <select
                name="graduationYear"
                value={graduationYear}
                onChange={onChange}
              >
                <option value="">Select year</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={phone}
                onChange={onChange}
                placeholder="Your phone number"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={onChange}
              placeholder="Create a password"
              required
              minLength="6"
            />
          </div>
          
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={onChange}
              placeholder="Confirm your password"
              required
            />
          </div>

          <label className="checkbox full-width">
            <input type="checkbox" required />
            <span>I agree to the Terms of Service and Privacy Policy</span>
          </label>
          
          <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="link">Sign in here</Link>
          </p>
        </div>
      </div>

      <div className="auth-background">
        <div className="background-content">
          <h2>Why Join ProgDash?</h2>
          <p>Get access to comprehensive placement preparation resources used by thousands of successful candidates.</p>
          <div className="features-list">
            <div className="feature">
              <span className="feature-icon">📈</span>
              <span>Track Your Progress</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🏆</span>
              <span>Compete with Peers</span>
            </div>
            <div className="feature">
              <span className="feature-icon">💼</span>
              <span>Get Job Ready</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🎓</span>
              <span>Learn from Experts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;