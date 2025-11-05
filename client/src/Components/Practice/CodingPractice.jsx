import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
import axios from 'axios';
import './CodingPractice.css';

const CodingPractice = () => {
  const [problems, setProblems] = useState([]);
  const [currentProblem, setCurrentProblem] = useState(0);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState([]);
  const [language, setLanguage] = useState('javascript');
  const [submissionResult, setSubmissionResult] = useState(null);

  useEffect(() => {
    fetchCodingProblems();
  }, []);

  const fetchCodingProblems = async () => {
    try {
      // Sample problems for demo
      const sampleProblems = [
        {
          _id: '1',
          question: 'Two Sum',
          category: 'coding',
          type: 'coding',
          difficulty: 'easy',
          explanation: 'Given an array of integers and a target, return indices of the two numbers that add up to the target.',
          codingData: {
            inputFormat: 'nums = [2,7,11,15], target = 9',
            outputFormat: '[0,1]',
            sampleInput: '[2,7,11,15]',
            sampleOutput: '[0,1]',
            testCases: [
              { input: '[2,7,11,15]', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
              { input: '[3,2,4]', output: '[1,2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' },
              { input: '[3,3]', output: '[0,1]', explanation: 'nums[0] + nums[1] = 3 + 3 = 6' }
            ]
          }
        },
        {
          _id: '2',
          question: 'Reverse a String',
          category: 'coding',
          type: 'coding',
          difficulty: 'easy',
          explanation: 'Write a function that reverses a string without using built-in reverse methods.',
          codingData: {
            inputFormat: 's = "hello"',
            outputFormat: '"olleh"',
            sampleInput: '"hello"',
            sampleOutput: '"olleh"',
            testCases: [
              { input: '"hello"', output: '"olleh"', explanation: 'Reverse of hello is olleh' },
              { input: '"world"', output: '"dlrow"', explanation: 'Reverse of world is dlrow' }
            ]
          }
        }
      ];

      try {
        const res = await axios.get('/api/questions?category=coding&type=coding');
        setProblems(res.data.length > 0 ? res.data : sampleProblems);
        if (res.data.length > 0 || sampleProblems.length > 0) {
          setCode(getInitialCode(language));
        }
      } catch (error) {
        setProblems(sampleProblems);
        setCode(getInitialCode(language));
      }
    } catch (error) {
      console.error('Error fetching coding problems:', error);
    }
  };

  const getInitialCode = (lang) => {
    const codeTemplates = {
      javascript: `function twoSum(nums, target) {
    // Your code here
    // Return indices of two numbers that add up to target
    // Example: nums = [2,7,11,15], target = 9 → return [0,1]
    
}

// Don't change this - it's for testing
console.log(twoSum([2,7,11,15], 9));`,
      python: `def two_sum(nums, target):
    # Your code here
    # Return indices of two numbers that add up to target
    # Example: nums = [2,7,11,15], target = 9 → return [0,1]
    pass

# Don't change this - it's for testing
print(two_sum([2,7,11,15], 9))`,
      java: `public class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
        // Return indices of two numbers that add up to target
        // Example: nums = [2,7,11,15], target = 9 → return [0,1]
        return new int[0];
    }
}`
    };
    return codeTemplates[lang] || codeTemplates.javascript;
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput('Running your code...');
    setTestResults([]);
    
    // Simulate code execution with timeout
    setTimeout(() => {
      const current = problems[currentProblem];
      if (current && current.codingData) {
        const results = current.codingData.testCases.map((testCase, index) => {
          // Simple simulation - in real app, this would execute actual code
          const passed = Math.random() > 0.3; // 70% pass rate for demo
          return {
            testCase: index + 1,
            input: testCase.input,
            expected: testCase.output,
            actual: passed ? testCase.output : 'Incorrect output',
            passed: passed,
            explanation: testCase.explanation
          };
        });
        
        setTestResults(results);
        const passedTests = results.filter(test => test.passed).length;
        const totalTests = results.length;
        setOutput(`Execution completed! ${passedTests}/${totalTests} test cases passed.`);
      }
      setIsRunning(false);
    }, 2000);
  };

  const handleSubmitCode = async () => {
    setIsRunning(true);
    setOutput('Submitting your solution...');
    
    // Simulate submission
    setTimeout(() => {
      const passedTests = testResults.filter(test => test.passed).length;
      const totalTests = testResults.length;
      const score = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
      
      const result = {
        score: score,
        passedTests: passedTests,
        totalTests: totalTests,
        time: '2.5s', // Simulated
        complexity: 'O(n)',
        feedback: score === 100 ? 'Excellent solution! 🎉' : 'Good attempt! Try to optimize further.'
      };
      
      setSubmissionResult(result);
      setOutput(`Submission complete! ${passedTests}/${totalTests} test cases passed. Score: ${score}%`);
      setIsRunning(false);

      // Save result to backend
      saveSubmissionResult(score);
    }, 1500);
  };

  const saveSubmissionResult = async (score) => {
    try {
      await axios.post('/api/interviews', {
        type: 'mock',
        category: 'coding',
        difficulty: problems[currentProblem]?.difficulty || 'medium',
        status: 'completed',
        completedAt: new Date(),
        duration: 300, // 5 minutes simulated
        questions: [{
          question: problems[currentProblem]?._id,
          userAnswer: code,
          isCorrect: score === 100
        }],
        result: {
          totalQuestions: 1,
          correctAnswers: score === 100 ? 1 : 0,
          score: score,
          timeTaken: 5
        }
      });

      // Update user progress
      if (score > 70) {
        await axios.put('/api/users/progress', {
          codingScore: Math.max(score, 70)
        });
      }
    } catch (error) {
      console.error('Error saving submission:', error);
    }
  };

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setCode(getInitialCode(newLanguage));
  };

  if (problems.length === 0) {
    return (
      <div className="coding-loading">
        <div className="loading-spinner"></div>
        <p>Loading coding problems...</p>
      </div>
    );
  }

  const problem = problems[currentProblem];

  return (
    <div className="coding-practice">
      {/* Header */}
      <div className="coding-header">
        <div className="header-info">
          <h1>Coding Practice</h1>
          <div className="problem-meta">
            <span className={`difficulty ${problem.difficulty}`}>
              {problem.difficulty}
            </span>
            <span className="problem-count">
              Problem {currentProblem + 1} of {problems.length}
            </span>
          </div>
        </div>
        <div className="header-actions">
          <select 
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="language-selector"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
          </select>
          <button 
            className="btn btn-outline"
            onClick={() => setCurrentProblem((currentProblem + 1) % problems.length)}
          >
            Next Problem →
          </button>
        </div>
      </div>

      <div className="coding-layout">
        {/* Problem Statement Panel */}
        <div className="problem-panel">
          <div className="panel-header">
            <h2>{problem.question}</h2>
          </div>
          
          <div className="problem-content">
            <div className="problem-description">
              <h3>Problem Description</h3>
              <p>{problem.explanation}</p>
            </div>

            {problem.codingData && (
              <>
                <div className="input-output-section">
                  <div className="io-group">
                    <h4>Input Format</h4>
                    <pre>{problem.codingData.inputFormat}</pre>
                  </div>
                  
                  <div className="io-group">
                    <h4>Output Format</h4>
                    <pre>{problem.codingData.outputFormat}</pre>
                  </div>
                </div>

                <div className="sample-section">
                  <h4>Sample Input & Output</h4>
                  <div className="sample-io">
                    <div className="sample-input">
                      <strong>Input:</strong>
                      <pre>{problem.codingData.sampleInput}</pre>
                    </div>
                    <div className="sample-output">
                      <strong>Output:</strong>
                      <pre>{problem.codingData.sampleOutput}</pre>
                    </div>
                  </div>
                </div>

                <div className="constraints">
                  <h4>Constraints</h4>
                  <ul>
                    <li>2 ≤ nums.length ≤ 10⁴</li>
                    <li>-10⁹ ≤ nums[i] ≤ 10⁹</li>
                    <li>-10⁹ ≤ target ≤ 10⁹</li>
                    <li>Only one valid answer exists</li>
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Code Editor Panel */}
        <div className="editor-panel">
          <div className="editor-header">
            <h3>Code Editor</h3>
            <div className="editor-actions">
              <button 
                className="btn btn-outline btn-sm"
                onClick={handleRunCode}
                disabled={isRunning}
              >
                {isRunning ? 'Running...' : 'Run Code'}
              </button>
              <button 
                className="btn btn-primary btn-sm"
                onClick={handleSubmitCode}
                disabled={isRunning}
              >
                {isRunning ? 'Submitting...' : 'Submit Solution'}
              </button>
            </div>
          </div>

          <textarea
            className="code-editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Write your solution here..."
            spellCheck="false"
          />

          {/* Output Panel */}
          <div className="output-panel">
            <h4>Output</h4>
            <pre className="output-content">{output}</pre>
          </div>

          {/* Test Results */}
          {testResults.length > 0 && (
            <div className="test-results">
              <h4>Test Results</h4>
              <div className="test-cases">
                {testResults.map((test, index) => (
                  <div key={index} className={`test-case ${test.passed ? 'passed' : 'failed'}`}>
                    <div className="test-header">
                      <span className="test-number">Test Case {test.testCase}</span>
                      <span className={`test-status ${test.passed ? 'passed' : 'failed'}`}>
                        {test.passed ? '✓ Passed' : '✗ Failed'}
                      </span>
                    </div>
                    <div className="test-details">
                      <div className="test-input">
                        <strong>Input:</strong> {test.input}
                      </div>
                      <div className="test-expected">
                        <strong>Expected:</strong> {test.expected}
                      </div>
                      {!test.passed && (
                        <div className="test-actual">
                          <strong>Your Output:</strong> {test.actual}
                        </div>
                      )}
                      <div className="test-explanation">
                        <strong>Explanation:</strong> {test.explanation}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submission Result */}
          {submissionResult && (
            <div className="submission-result">
              <h4>Submission Result</h4>
              <div className="result-card">
                <div className="result-score">
                  <span className="score-value">{submissionResult.score}%</span>
                  <span className="score-label">Score</span>
                </div>
                <div className="result-details">
                  <div className="result-item">
                    <span>Tests Passed:</span>
                    <span>{submissionResult.passedTests}/{submissionResult.totalTests}</span>
                  </div>
                  <div className="result-item">
                    <span>Time:</span>
                    <span>{submissionResult.time}</span>
                  </div>
                  <div className="result-item">
                    <span>Complexity:</span>
                    <span>{submissionResult.complexity}</span>
                  </div>
                  <div className="result-feedback">
                    {submissionResult.feedback}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodingPractice;