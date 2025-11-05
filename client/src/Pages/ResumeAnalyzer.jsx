import React, { useState, useRef } from 'react';
import { useAuth } from '../Context/AuthContext';
import axios from 'axios';
import './ResumeAnalyzer.css';

const ResumeAnalyzer = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('upload');
  const [uploading, setUploading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a PDF or Word document');
      return;
    }

    // Check file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await axios.post('/api/resumes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setAnalysis(res.data.resume.analysis);
      setActiveTab('results');
    } catch (error) {
      console.error('Error uploading resume:', error);
      alert('Error uploading resume. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleTextAnalysis = async () => {
    if (!resumeText.trim()) {
      alert('Please enter your resume text');
      return;
    }

    setAnalyzing(true);

    try {
      const res = await axios.post('/api/resumes/analyze-text', {
        resumeText: resumeText,
        targetRole: 'Software Engineer'
      });

      setAnalysis(res.data);
      setActiveTab('results');
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Error analyzing resume. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#28a745';
    if (score >= 60) return '#ffc107';
    return '#dc3545';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div className="resume-analyzer">
      {/* Header */}
      <div className="analyzer-header">
        <div className="header-content">
          <h1>Resume Analyzer 📄</h1>
          <p>Get instant feedback on your resume and improve your chances of getting noticed</p>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-number">1.5x</span>
            <span className="stat-label">Better Response</span>
          </div>
          <div className="stat">
            <span className="stat-number">500+</span>
            <span className="stat-label">Keywords</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="analyzer-tabs">
        <button 
          className={`tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          📤 Upload Resume
        </button>
        <button 
          className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
        >
          📝 Paste Text
        </button>
        <button 
          className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`}
          onClick={() => setActiveTab('results')}
          disabled={!analysis}
        >
          📊 Results {analysis && '✅'}
        </button>
      </div>

      {/* Content */}
      <div className="analyzer-content">
        {activeTab === 'upload' && (
          <div className="upload-tab">
            <div className="upload-card">
              <div className="upload-icon">📄</div>
              <h2>Upload Your Resume</h2>
              <p>Upload your resume in PDF or Word format for comprehensive analysis</p>
              
              <div className="upload-zone">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx"
                  style={{ display: 'none' }}
                />
                <div className="upload-placeholder">
                  <div className="placeholder-icon">📤</div>
                  <h3>Drop your resume here or click to browse</h3>
                  <p>Supports: PDF, DOC, DOCX (Max 5MB)</p>
                </div>
                <button 
                  className="btn btn-primary btn-large"
                  onClick={triggerFileInput}
                  disabled={uploading}
                >
                  {uploading ? 'Uploading...' : 'Choose File'}
                </button>
              </div>

              <div className="upload-features">
                <h4>What we analyze:</h4>
                <div className="features-grid">
                  <div className="feature">
                    <span className="feature-icon">🔑</span>
                    <span>Keyword Optimization</span>
                  </div>
                  <div className="feature">
                    <span className="feature-icon">📊</span>
                    <span>ATS Compatibility</span>
                  </div>
                  <div className="feature">
                    <span className="feature-icon">🎯</span>
                    <span>Skills Assessment</span>
                  </div>
                  <div className="feature">
                    <span className="feature-icon">💡</span>
                    <span>Improvement Tips</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="text-tab">
            <div className="text-card">
              <h2>Paste Your Resume Text</h2>
              <p>Copy and paste your resume content for instant analysis</p>
              
              <div className="text-input-section">
                <textarea
                  className="resume-textarea"
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume content here...
                  
Example:
John Doe
Software Engineer
Email: john@example.com

EXPERIENCE
• Developed web applications using React and Node.js
• Implemented RESTful APIs and database design
• Collaborated with cross-functional teams

SKILLS
JavaScript, React, Node.js, Python, MongoDB"
                  rows={15}
                />
                <div className="text-stats">
                  <span>Characters: {resumeText.length}</span>
                  <span>Words: {resumeText.split(/\s+/).filter(Boolean).length}</span>
                </div>
              </div>

              <button 
                className="btn btn-primary btn-large"
                onClick={handleTextAnalysis}
                disabled={analyzing || !resumeText.trim()}
              >
                {analyzing ? 'Analyzing...' : 'Analyze Resume'}
              </button>

              <div className="text-tips">
                <h4>Tips for better analysis:</h4>
                <ul>
                  <li>Include all sections: Experience, Education, Skills, Projects</li>
                  <li>Use bullet points for readability</li>
                  <li>Include specific technologies and tools</li>
                  <li>Add quantifiable achievements</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'results' && analysis && (
          <div className="results-tab">
            <div className="results-header">
              <h2>Resume Analysis Results</h2>
              <p>Detailed breakdown of your resume's strengths and areas for improvement</p>
            </div>

            {/* Overall Score */}
            <div className="score-card">
              <div className="score-overview">
                <div className="overall-score">
                  <div 
                    className="score-circle"
                    style={{ '--score-color': getScoreColor(analysis.score) }}
                  >
                    <span className="score-value">{analysis.score}%</span>
                    <span className="score-label">Overall Score</span>
                  </div>
                  <div className="score-description">
                    <h3>{getScoreLabel(analysis.score)}</h3>
                    <p>{analysis.summary}</p>
                  </div>
                </div>
                
                <div className="score-details">
                  <div className="detail-item">
                    <span className="detail-label">ATS Score</span>
                    <div className="detail-value">
                      <span className="score">{analysis.atsScore}%</span>
                      <div className="score-bar">
                        <div 
                          className="score-fill"
                          style={{ 
                            width: `${analysis.atsScore}%`,
                            backgroundColor: getScoreColor(analysis.atsScore)
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              {/* Strengths */}
              <div className="analysis-card strengths">
                <h3>✅ Strengths</h3>
                <div className="strengths-list">
                  {analysis.strengths.map((strength, index) => (
                    <div key={index} className="strength-item">
                      <span className="strength-icon">👍</span>
                      <span>{strength}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Improvements */}
              <div className="analysis-card improvements">
                <h3>💡 Areas for Improvement</h3>
                <div className="improvements-list">
                  {analysis.improvements.map((improvement, index) => (
                    <div key={index} className="improvement-item">
                      <span className="improvement-icon">🔧</span>
                      <span>{improvement}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Keywords */}
              <div className="analysis-card keywords">
                <h3>🔑 Keywords Found</h3>
                <div className="keywords-list">
                  {analysis.keywords.map((keyword, index) => (
                    <span key={index} className="keyword-tag">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="analysis-card missing-keywords">
                <h3>🎯 Recommended Keywords</h3>
                <div className="keywords-list">
                  {analysis.missingKeywords.slice(0, 10).map((keyword, index) => (
                    <span key={index} className="keyword-tag missing">
                      {keyword}
                    </span>
                  ))}
                </div>
                <p className="keyword-tip">
                  Add these keywords to improve ATS compatibility
                </p>
              </div>
            </div>

            {/* Action Steps */}
            <div className="action-steps">
              <h3>Next Steps</h3>
              <div className="steps-grid">
                <div className="step-card">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <h4>Add Missing Keywords</h4>
                    <p>Incorporate recommended technologies and skills</p>
                  </div>
                </div>
                <div className="step-card">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <h4>Quantify Achievements</h4>
                    <p>Add numbers and metrics to your experience</p>
                  </div>
                </div>
                <div className="step-card">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <h4>Optimize Structure</h4>
                    <p>Follow best practices for resume formatting</p>
                  </div>
                </div>
                <div className="step-card">
                  <div className="step-number">4</div>
                  <div className="step-content">
                    <h4>Review & Update</h4>
                    <p>Re-analyze after making changes</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="results-actions">
              <button 
                className="btn btn-primary"
                onClick={() => setActiveTab('upload')}
              >
                Analyze Another Resume
              </button>
              <button className="btn btn-outline">
                Download Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeAnalyzer;