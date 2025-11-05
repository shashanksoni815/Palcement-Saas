const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/placement-prep', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.log('❌ MongoDB Connection Error:', err));

// ==================== DATABASE MODELS ====================

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  profile: {
    college: String,
    branch: String,
    graduationYear: Number,
    phone: String,
    resume: String,
    skills: [String],
    targetCompanies: [String]
  },
  progress: {
    aptitudeScore: { type: Number, default: 0 },
    codingScore: { type: Number, default: 0 },
    behavioralScore: { type: Number, default: 0 },
    totalTests: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 }
  },
  subscription: { type: String, enum: ['free', 'premium'], default: 'free' }
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', UserSchema);

const QuestionSchema = new mongoose.Schema({
  category: { type: String, enum: ['aptitude', 'coding', 'behavioral', 'hr'], required: true },
  type: { type: String, enum: ['mcq', 'coding', 'text'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  question: { type: String, required: true },
  options: [String],
  correctAnswer: mongoose.Schema.Types.Mixed,
  explanation: String,
  tags: [String],
  codingData: {
    inputFormat: String,
    outputFormat: String,
    sampleInput: String,
    sampleOutput: String,
    testCases: [{
      input: String,
      output: String,
      explanation: String
    }]
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

const Question = mongoose.model('Question', QuestionSchema);

const InterviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['mock', 'ai', 'peer'], required: true },
  category: { type: String, enum: ['aptitude', 'coding', 'behavioral', 'fullstack'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  status: { type: String, enum: ['scheduled', 'in-progress', 'completed', 'cancelled'], default: 'scheduled' },
  scheduledAt: Date,
  completedAt: Date,
  duration: Number,
  questions: [{
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    userAnswer: mongoose.Schema.Types.Mixed,
    isCorrect: Boolean,
    timeSpent: Number
  }],
  result: {
    totalQuestions: Number,
    correctAnswers: Number,
    score: Number,
    timeTaken: Number,
    feedback: String,
    strengths: [String],
    improvements: [String]
  },
  partner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

const Interview = mongoose.model('Interview', InterviewSchema);

// ==================== MIDDLEWARE ====================

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {});
    
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin required.' });
    }
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Authentication failed' });
  }
};

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// ==================== AUTH ROUTES ====================

// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, profile } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    user = new User({
      name,
      email,
      password,
      role: role || 'student',
      profile: profile || {}
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile
      }
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login User
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        progress: user.progress
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Current User
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    console.error('Get User Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== USER ROUTES ====================

// Get user stats for dashboard
app.get('/api/users/stats', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const interviews = await Interview.find({ user: userId });
    const totalTests = interviews.length;
    const averageScore = interviews.length > 0 
      ? interviews.reduce((acc, curr) => acc + (curr.result?.score || 0), 0) / interviews.length 
      : 0;
    
    const upcomingInterviews = await Interview.countDocuments({
      user: userId,
      status: 'scheduled'
    });

    res.json({
      totalTests,
      averageScore: Math.round(averageScore),
      upcomingInterviews,
      strengths: ['Quantitative Aptitude', 'Problem Solving'],
      improvements: ['Time Management', 'Data Structures']
    });
  } catch (error) {
    console.error('Stats Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (admin only)
app.get('/api/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Get Users Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user progress
app.put('/api/users/progress', auth, async (req, res) => {
  try {
    const { aptitudeScore, codingScore, behavioralScore } = req.body;
    const updateData = {};
    
    if (aptitudeScore !== undefined) updateData['progress.aptitudeScore'] = aptitudeScore;
    if (codingScore !== undefined) updateData['progress.codingScore'] = codingScore;
    if (behavioralScore !== undefined) updateData['progress.behavioralScore'] = behavioralScore;

    // Update total tests and average score
    const interviews = await Interview.find({ user: req.user.id });
    updateData['progress.totalTests'] = interviews.length;
    
    if (interviews.length > 0) {
      const avgScore = interviews.reduce((acc, curr) => acc + (curr.result?.score || 0), 0) / interviews.length;
      updateData['progress.averageScore'] = Math.round(avgScore);
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateData },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    console.error('Update Progress Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== QUESTION ROUTES ====================

// Get all questions with filters
app.get('/api/questions', auth, async (req, res) => {
  try {
    const { category, difficulty, type, limit } = req.query;
    let filter = {};
    
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (type) filter.type = type;

    let query = Question.find(filter).sort({ createdAt: -1 });
    
    if (limit) {
      query = query.limit(parseInt(limit));
    }

    const questions = await query;
    res.json(questions);
  } catch (error) {
    console.error('Get Questions Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a question (admin only)
app.post('/api/questions', adminAuth, async (req, res) => {
  try {
    const { question, category, type, difficulty, options, correctAnswer, explanation, codingData } = req.body;

    if (!question || !category || !type) {
      return res.status(400).json({ message: 'Please fill required fields' });
    }

    const newQuestion = new Question({
      question,
      category,
      type,
      difficulty: difficulty || 'medium',
      options,
      correctAnswer,
      explanation,
      codingData,
      createdBy: req.user.id
    });

    await newQuestion.save();
    res.status(201).json(newQuestion);
  } catch (error) {
    console.error('Create Question Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a question (admin only)
app.delete('/api/questions/:id', adminAuth, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete Question Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== INTERVIEW ROUTES ====================

// Get user's interviews
app.get('/api/interviews/my-interviews', auth, async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user.id })
      .sort({ scheduledAt: -1 })
      .populate('questions.question');
    res.json(interviews);
  } catch (error) {
    console.error('Get Interviews Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get recent interviews
app.get('/api/interviews/recent', auth, async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user.id })
      .sort({ completedAt: -1 })
      .limit(5)
      .populate('questions.question');
    
    res.json(interviews);
  } catch (error) {
    console.error('Get Recent Interviews Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Schedule a new interview
app.post('/api/interviews/schedule', auth, async (req, res) => {
  try {
    const { type, category, difficulty, scheduledAt, duration } = req.body;

    if (!type || !category || !scheduledAt) {
      return res.status(400).json({ message: 'Please fill required fields' });
    }

    const interview = new Interview({
      type,
      category,
      difficulty: difficulty || 'medium',
      scheduledAt: new Date(scheduledAt),
      duration: duration || 60,
      user: req.user.id,
      status: 'scheduled'
    });

    await interview.save();
    res.status(201).json(interview);
  } catch (error) {
    console.error('Schedule Interview Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create interview result
app.post('/api/interviews', auth, async (req, res) => {
  try {
    const { type, category, difficulty, status, duration, questions, result } = req.body;

    const interview = new Interview({
      type,
      category,
      difficulty,
      status: status || 'completed',
      completedAt: new Date(),
      duration,
      questions,
      result,
      user: req.user.id
    });

    await interview.save();
    res.status(201).json(interview);
  } catch (error) {
    console.error('Create Interview Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel an interview
app.put('/api/interviews/:id/cancel', auth, async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    interview.status = 'cancelled';
    await interview.save();

    res.json({ message: 'Interview cancelled successfully' });
  } catch (error) {
    console.error('Cancel Interview Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== RESUME ROUTES ====================

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = 'uploads/resumes';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, `resume-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and Word documents are allowed'), false);
    }
  }
});

// Resume Schema
const ResumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: String,
  fileUrl: String,
  analysis: {
    score: Number,
    strengths: [String],
    improvements: [String],
    keywords: [String],
    missingKeywords: [String],
    atsScore: Number,
    summary: String
  },
  parsedData: {
    name: String,
    email: String,
    phone: String,
    education: [{
      degree: String,
      institution: String,
      year: String,
      grade: String
    }],
    experience: [{
      title: String,
      company: String,
      duration: String,
      description: String
    }],
    skills: [String],
    projects: [{
      name: String,
      description: String,
      technologies: [String]
    }]
  }
}, { timestamps: true });

const Resume = mongoose.model('Resume', ResumeSchema);

// Upload and analyze resume
app.post('/api/resumes/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a resume file' });
    }

    // Simulate resume analysis (in real app, use NLP/AI services)
    const analysisResult = analyzeResumeContent(req.file.filename);

    const resume = new Resume({
      user: req.user.id,
      fileName: req.file.filename,
      fileUrl: `/api/resumes/file/${req.file.filename}`,
      analysis: analysisResult
    });

    await resume.save();

    // Update user's resume reference
    await User.findByIdAndUpdate(req.user.id, {
      $set: { 'profile.resume': resume._id }
    });

    res.json({
      message: 'Resume uploaded and analyzed successfully',
      resume: resume
    });
  } catch (error) {
    console.error('Upload Resume Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Analyze resume text
app.post('/api/resumes/analyze-text', auth, async (req, res) => {
  try {
    const { resumeText, targetRole } = req.body;
    
    if (!resumeText) {
      return res.status(400).json({ message: 'Resume text is required' });
    }

    const analysis = analyzeResumeText(resumeText, targetRole);
    
    res.json(analysis);
  } catch (error) {
    console.error('Analyze Resume Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's resumes
app.get('/api/resumes', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    console.error('Get Resumes Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resume analysis helper functions
function analyzeResumeContent(filename) {
  // Simulated analysis - in real app, integrate with NLP services
  const skills = ['JavaScript', 'React', 'Node.js', 'Python', 'MongoDB', 'AWS'];
  const missing = ['Docker', 'Kubernetes', 'TypeScript'];
  
  return {
    score: Math.floor(Math.random() * 30) + 70, // 70-100
    strengths: skills.slice(0, 3),
    improvements: missing,
    keywords: skills,
    missingKeywords: missing,
    atsScore: Math.floor(Math.random() * 20) + 80, // 80-100
    summary: 'Good technical foundation. Consider adding more cloud technologies and containerization skills.'
  };
}

function analyzeResumeText(text, targetRole = 'software engineer') {
  const techKeywords = {
    'Frontend': ['react', 'javascript', 'html', 'css', 'angular', 'vue', 'typescript'],
    'Backend': ['node.js', 'python', 'java', 'spring', 'express', 'django', 'flask'],
    'Database': ['mongodb', 'mysql', 'postgresql', 'redis', 'sql'],
    'DevOps': ['docker', 'kubernetes', 'aws', 'azure', 'ci/cd', 'jenkins'],
    'Tools': ['git', 'github', 'jira', 'docker', 'webpack']
  };

  const foundKeywords = [];
  const missingKeywords = [];
  let score = 0;

  Object.entries(techKeywords).forEach(([category, keywords]) => {
    keywords.forEach(keyword => {
      if (text.toLowerCase().includes(keyword.toLowerCase())) {
        foundKeywords.push(keyword);
        score += 5;
      } else {
        missingKeywords.push(keyword);
      }
    });
  });

  return {
    score: Math.min(100, score),
    strengths: foundKeywords.slice(0, 5),
    improvements: missingKeywords.slice(0, 5),
    keywords: foundKeywords,
    missingKeywords: missingKeywords,
    atsScore: Math.min(100, score + 20),
    summary: `Resume shows strength in ${foundKeywords.length} technical areas. Consider adding: ${missingKeywords.slice(0, 3).join(', ')}`
  };
}

// Serve resume files
app.get('/api/resumes/file/:filename', auth, (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, uploadsDir, filename);
  
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).json({ message: 'File not found' });
  }
});

// ==================== BEHAVIORAL ROUTES ====================

// Get behavioral questions
app.get('/api/behavioral/questions', auth, async (req, res) => {
  try {
    const { category, difficulty } = req.query;
    let filter = { category: 'behavioral' };
    
    if (difficulty) filter.difficulty = difficulty;

    const questions = await Question.find(filter);
    
    // If no questions in DB, return sample ones
    if (questions.length === 0) {
      const sampleQuestions = [
        {
          _id: '1',
          category: 'behavioral',
          type: 'text',
          difficulty: 'medium',
          question: 'Tell me about a time you faced a conflict while working on a team. How did you handle it?',
          explanation: 'Use STAR method: Situation, Task, Action, Result'
        },
        {
          _id: '2',
          category: 'behavioral',
          type: 'text',
          difficulty: 'medium',
          question: 'Describe a situation where you had to meet a tight deadline. What was your approach?',
          explanation: 'Focus on time management and prioritization skills'
        },
        {
          _id: '3',
          category: 'behavioral',
          type: 'text',
          difficulty: 'hard',
          question: 'Tell me about a time you failed and what you learned from it.',
          explanation: 'Be honest and show growth mindset'
        }
      ];
      return res.json(sampleQuestions);
    }

    res.json(questions);
  } catch (error) {
    console.error('Get Behavioral Questions Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit behavioral answer
app.post('/api/behavioral/submit', auth, async (req, res) => {
  try {
    const { questionId, answer, recordingUrl } = req.body;

    // Analyze answer (simplified - in real app, use AI)
    const analysis = analyzeBehavioralAnswer(answer);

    // Save response
    const behavioralResponse = new BehavioralResponse({
      user: req.user.id,
      question: questionId,
      answer: answer,
      recordingUrl: recordingUrl,
      analysis: analysis
    });

    await behavioralResponse.save();

    res.json({
      message: 'Answer submitted successfully',
      analysis: analysis
    });
  } catch (error) {
    console.error('Submit Behavioral Answer Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Behavioral Response Schema
const BehavioralResponseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  answer: String,
  recordingUrl: String,
  analysis: {
    clarity: Number,
    structure: Number,
    relevance: Number,
    confidence: Number,
    feedback: String,
    improvements: [String]
  }
}, { timestamps: true });

const BehavioralResponse = mongoose.model('BehavioralResponse', BehavioralResponseSchema);

function analyzeBehavioralAnswer(answer) {
  const words = answer.split(' ');
  const starKeywords = ['situation', 'task', 'action', 'result'];
  let starScore = 0;

  starKeywords.forEach(keyword => {
    if (answer.toLowerCase().includes(keyword)) {
      starScore += 25;
    }
  });

  return {
    clarity: Math.min(100, (words.length > 100 ? 80 : 60) + Math.random() * 20),
    structure: starScore,
    relevance: Math.floor(Math.random() * 30) + 70,
    confidence: Math.floor(Math.random() * 25) + 75,
    feedback: 'Good use of structured approach. Consider providing more specific examples and quantifiable results.',
    improvements: ['Add more metrics', 'Use stronger action verbs', 'Connect to job requirements']
  };
}

// ==================== COMPANY ROUTES ====================

// Company Schema
const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: String,
  description: String,
  preparationTips: [String],
  commonQuestions: [{
    question: String,
    category: String,
    difficulty: String
  }],
  interviewProcess: [String],
  salaryRange: {
    min: Number,
    max: Number,
    currency: String
  },
  technologies: [String],
  tags: [String]
}, { timestamps: true });

const Company = mongoose.model('Company', CompanySchema);

// Get all companies
app.get('/api/companies', auth, async (req, res) => {
  try {
    const companies = await Company.find();
    res.json(companies);
  } catch (error) {
    console.error('Get Companies Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get company by ID
app.get('/api/companies/:id', auth, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    console.error('Get Company Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Seed companies (run once)
app.post('/api/seed/companies', adminAuth, async (req, res) => {
  try {
    const companies = [
      {
        name: 'Google',
        logo: '🚀',
        description: 'Leading technology company focusing on internet-related services and products.',
        preparationTips: [
          'Focus on data structures and algorithms',
          'Practice system design questions',
          'Be prepared for behavioral questions using STAR method',
          'Understand Google\'s leadership principles'
        ],
        commonQuestions: [
          {
            question: 'How would you design YouTube?',
            category: 'system design',
            difficulty: 'hard'
          },
          {
            question: 'Find the kth largest element in an array',
            category: 'coding',
            difficulty: 'medium'
          }
        ],
        interviewProcess: [
          'Phone Screen (45 mins)',
          'Onsite (4-5 rounds)',
          'Technical Interviews',
          'System Design',
          'Behavioral Interview'
        ],
        salaryRange: {
          min: 120000,
          max: 250000,
          currency: 'USD'
        },
        technologies: ['C++', 'Java', 'Python', 'Go', 'JavaScript'],
        tags: ['FAANG', 'Tech Giant', 'Mountain View']
      },
      {
        name: 'Amazon',
        logo: '📦',
        description: 'Multinational technology company focusing on e-commerce, cloud computing, and AI.',
        preparationTips: [
          'Study leadership principles thoroughly',
          'Prepare for both technical and behavioral questions',
          'Practice system design for scalable systems',
          'Understand AWS services'
        ],
        commonQuestions: [
          {
            question: 'How would you design Amazon.com?',
            category: 'system design',
            difficulty: 'hard'
          },
          {
            question: 'Implement LRU Cache',
            category: 'coding',
            difficulty: 'medium'
          }
        ],
        interviewProcess: [
          'Online Assessment',
          'Phone Interview',
          'Onsite Loop (4-5 interviews)',
          'Bar Raiser Round'
        ],
        salaryRange: {
          min: 110000,
          max: 180000,
          currency: 'USD'
        },
        technologies: ['Java', 'AWS', 'React', 'TypeScript', 'DynamoDB'],
        tags: ['FAANG', 'E-commerce', 'Seattle']
      }
    ];

    await Company.insertMany(companies);
    res.json({ message: 'Companies seeded successfully' });
  } catch (error) {
    console.error('Seed Companies Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== PEER INTERVIEW ROUTES ====================

// Peer Match Schema
const PeerMatchSchema = new mongoose.Schema({
  user1: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user2: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { 
    type: String, 
    enum: ['waiting', 'matched', 'in-progress', 'completed', 'cancelled'],
    default: 'waiting'
  },
  category: String,
  difficulty: String,
  scheduledAt: Date,
  roomId: String,
  feedback: {
    fromUser1: {
      rating: Number,
      comments: String,
      strengths: [String],
      improvements: [String]
    },
    fromUser2: {
      rating: Number,
      comments: String,
      strengths: [String],
      improvements: [String]
    }
  }
}, { timestamps: true });

const PeerMatch = mongoose.model('PeerMatch', PeerMatchSchema);

// Find peer for interview
app.post('/api/peer/find', auth, async (req, res) => {
  try {
    const { category, difficulty } = req.body;
    
    // Look for waiting matches
    const existingMatch = await PeerMatch.findOne({
      status: 'waiting',
      category: category,
      difficulty: difficulty,
      user1: { $ne: req.user.id }
    });

    if (existingMatch) {
      // Match found
      existingMatch.user2 = req.user.id;
      existingMatch.status = 'matched';
      existingMatch.roomId = `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      await existingMatch.save();

      await existingMatch.populate('user1', 'name email profile');
      await existingMatch.populate('user2', 'name email profile');

      res.json({
        message: 'Peer match found!',
        match: existingMatch
      });
    } else {
      // Create new waiting match
      const newMatch = new PeerMatch({
        user1: req.user.id,
        category: category,
        difficulty: difficulty,
        status: 'waiting'
      });

      await newMatch.save();
      
      res.json({
        message: 'Waiting for peer match...',
        match: newMatch
      });
    }
  } catch (error) {
    console.error('Find Peer Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit peer feedback
app.post('/api/peer/feedback', auth, async (req, res) => {
  try {
    const { matchId, rating, comments, strengths, improvements } = req.body;

    const match = await PeerMatch.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    // Determine if feedback is from user1 or user2
    const isUser1 = match.user1.toString() === req.user.id;
    const feedbackField = isUser1 ? 'fromUser1' : 'fromUser2';

    match.feedback[feedbackField] = {
      rating: rating,
      comments: comments,
      strengths: strengths,
      improvements: improvements
    };

    // If both users have submitted feedback, mark as completed
    if (match.feedback.fromUser1 && match.feedback.fromUser2) {
      match.status = 'completed';
    }

    await match.save();
    res.json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error('Submit Peer Feedback Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== RESUME BUILDER ROUTES ====================

// Save resume template
app.post('/api/resume-builder/save', auth, async (req, res) => {
  try {
    const { templateId, personalInfo, education, experience, skills, projects, customSections } = req.body;

    const resumeTemplate = new ResumeTemplate({
      user: req.user.id,
      templateId: templateId,
      personalInfo: personalInfo,
      education: education,
      experience: experience,
      skills: skills,
      projects: projects,
      customSections: customSections
    });

    await resumeTemplate.save();
    res.json({ message: 'Resume saved successfully', resume: resumeTemplate });
  } catch (error) {
    console.error('Save Resume Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's resume templates
app.get('/api/resume-builder/templates', auth, async (req, res) => {
  try {
    const templates = await ResumeTemplate.find({ user: req.user.id }).sort({ updatedAt: -1 });
    res.json(templates);
  } catch (error) {
    console.error('Get Resume Templates Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resume Template Schema
const ResumeTemplateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  templateId: String,
  personalInfo: {
    name: String,
    email: String,
    phone: String,
    location: String,
    linkedin: String,
    github: String,
    portfolio: String
  },
  education: [{
    degree: String,
    institution: String,
    location: String,
    duration: String,
    grade: String,
    achievements: [String]
  }],
  experience: [{
    title: String,
    company: String,
    location: String,
    duration: String,
    description: [String],
    technologies: [String]
  }],
  skills: {
    technical: [String],
    soft: [String],
    tools: [String],
    languages: [String]
  },
  projects: [{
    name: String,
    description: String,
    technologies: [String],
    link: String,
    highlights: [String]
  }],
  customSections: mongoose.Schema.Types.Mixed
}, { timestamps: true });

const ResumeTemplate = mongoose.model('ResumeTemplate', ResumeTemplateSchema);

// ==================== ANALYTICS ROUTES ====================

// Get comprehensive analytics
app.get('/api/analytics/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user data
    const user = await User.findById(userId);
    const interviews = await Interview.find({ user: userId });
    const resumes = await Resume.find({ user: userId });
    const behavioralResponses = await BehavioralResponse.find({ user: userId });

    // Calculate metrics
    const totalPracticeTime = interviews.reduce((acc, curr) => acc + (curr.duration || 0), 0);
    const avgScore = interviews.length > 0 ? 
      interviews.reduce((acc, curr) => acc + (curr.result?.score || 0), 0) / interviews.length : 0;
    
    const categoryScores = {
      aptitude: calculateCategoryScore(interviews, 'aptitude'),
      coding: calculateCategoryScore(interviews, 'coding'),
      behavioral: calculateCategoryScore(interviews, 'behavioral')
    };

    const progressOverTime = calculateProgressOverTime(interviews);
    const skillDistribution = calculateSkillDistribution(resumes, interviews);
    const preparationReadiness = calculateReadinessScore(user, interviews, resumes);

    res.json({
      overview: {
        totalTests: interviews.length,
        totalPracticeTime: Math.round(totalPracticeTime / 60), // in hours
        averageScore: Math.round(avgScore),
        resumeScore: resumes.length > 0 ? resumes[0].analysis.score : 0,
        readinessScore: preparationReadiness
      },
      categoryScores: categoryScores,
      progressOverTime: progressOverTime,
      skillDistribution: skillDistribution,
      strengths: user.progress?.strengths || ['Problem Solving', 'Technical Knowledge'],
      improvements: user.progress?.improvements || ['Time Management', 'Communication'],
      recentActivity: interviews.slice(0, 5).map(i => ({
        date: i.completedAt,
        type: i.category,
        score: i.result?.score,
        duration: i.duration
      }))
    });
  } catch (error) {
    console.error('Analytics Dashboard Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper functions for analytics
function calculateCategoryScore(interviews, category) {
  const categoryInterviews = interviews.filter(i => i.category === category);
  if (categoryInterviews.length === 0) return 0;
  
  return Math.round(
    categoryInterviews.reduce((acc, curr) => acc + (curr.result?.score || 0), 0) / categoryInterviews.length
  );
}

function calculateProgressOverTime(interviews) {
  const last30Days = interviews
    .filter(i => i.completedAt && new Date(i.completedAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
    .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));

  return last30Days.map(interview => ({
    date: interview.completedAt,
    score: interview.result?.score,
    category: interview.category
  }));
}

function calculateSkillDistribution(resumes, interviews) {
  const skills = {};
  
  // Extract skills from resumes
  resumes.forEach(resume => {
    if (resume.analysis?.keywords) {
      resume.analysis.keywords.forEach(skill => {
        skills[skill] = (skills[skill] || 0) + 10;
      });
    }
  });

  // Adjust based on interview performance
  interviews.forEach(interview => {
    if (interview.result?.score > 80) {
      // High score interviews boost related skills
      if (interview.category === 'coding') {
        ['JavaScript', 'Python', 'Algorithms'].forEach(skill => {
          skills[skill] = (skills[skill] || 0) + 5;
        });
      }
    }
  });

  return Object.entries(skills)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([skill, score]) => ({ skill, score: Math.min(100, score) }));
}

function calculateReadinessScore(user, interviews, resumes) {
  let score = 50; // Base score

  // Resume quality (30%)
  if (resumes.length > 0) {
    score += (resumes[0].analysis?.score || 0) * 0.3;
  }

  // Interview performance (40%)
  if (interviews.length > 0) {
    const avgInterviewScore = interviews.reduce((acc, curr) => acc + (curr.result?.score || 0), 0) / interviews.length;
    score += avgInterviewScore * 0.4;
  }

  // Practice consistency (20%)
  const recentInterviews = interviews.filter(i => 
    new Date(i.completedAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  );
  if (recentInterviews.length >= 3) score += 20;
  else if (recentInterviews.length >= 1) score += 10;

  // Behavioral preparation (10%)
  if (user.progress?.behavioralScore > 70) score += 10;

  return Math.min(100, Math.round(score));
}




// ==================== SEED DATA ====================

// Seed sample questions (run once)
app.post('/api/seed/questions', adminAuth, async (req, res) => {
  try {
    const sampleQuestions = [
      {
        category: 'aptitude',
        type: 'mcq',
        difficulty: 'easy',
        question: 'What is the time complexity of binary search algorithm?',
        options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'],
        correctAnswer: 'O(log n)',
        explanation: 'Binary search divides the search space in half each time, resulting in logarithmic time complexity.'
      },
      {
        category: 'aptitude',
        type: 'mcq',
        difficulty: 'medium',
        question: 'If a train running at 72 km/hr crosses a pole in 67 seconds, what is the length of the train?',
        options: ['350 meters', '400 meters', '450 meters', '500 meters'],
        correctAnswer: '400 meters',
        explanation: 'Speed = 72 km/hr = 20 m/s, Length = Speed × Time = 20 × 20 = 400 meters'
      },
      {
        category: 'coding',
        type: 'coding',
        difficulty: 'easy',
        question: 'Two Sum: Given an array of integers and a target, return indices of two numbers that add up to target.',
        explanation: 'You may assume that each input would have exactly one solution, and you may not use the same element twice.',
        codingData: {
          inputFormat: 'nums = [2,7,11,15], target = 9',
          outputFormat: '[0,1]',
          sampleInput: '[2,7,11,15]',
          sampleOutput: '[0,1]',
          testCases: [
            { input: '[2,7,11,15]', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
            { input: '[3,2,4]', output: '[1,2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' }
          ]
        }
      },
      {
        category: 'behavioral',
        type: 'text',
        difficulty: 'medium',
        question: 'Tell me about a time you had to handle a difficult stakeholder. How did you manage the situation?',
        explanation: 'Use the STAR method (Situation, Task, Action, Result) to structure your answer.'
      }
    ];

    await Question.insertMany(sampleQuestions);
    res.json({ message: 'Sample questions added successfully' });
  } catch (error) {
    console.error('Seed Questions Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Seed admin user (run once)
app.post('/api/seed/admin', async (req, res) => {
  try {
    const adminExists = await User.findOne({ email: 'admin@placementprep.com' });
    
    if (adminExists) {
      return res.json({ message: 'Admin user already exists' });
    }

    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@placementprep.com',
      password: 'admin123',
      role: 'admin'
    });

    await adminUser.save();
    res.json({ message: 'Admin user created successfully' });
  } catch (error) {
    console.error('Seed Admin Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== ADMIN ROUTES ====================

// Get all interviews (admin only)
app.get('/api/interviews/all', adminAuth, async (req, res) => {
  try {
    const interviews = await Interview.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(interviews);
  } catch (error) {
    console.error('Get All Interviews Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user (admin only)
app.delete('/api/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete User Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Placement Prep API is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ==================== ERROR HANDLING ====================

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Global Error Handler
app.use((error, req, res, next) => {
  console.error('Global Error Handler:', error);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
  });
});

// ==================== SERVER START ====================

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server gracefully...');
  await mongoose.connection.close();
  console.log('✅ MongoDB connection closed.');
  process.exit(0);
});