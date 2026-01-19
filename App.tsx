import React, { useState, useEffect } from 'react';
import { AppView, UserProfile, Question, TestResult, DeepDiveContent } from './types';
import { generateTest, evaluateTest, getGrammarDeepDive } from './services/gemini';
import { ProgressBar } from './components/ProgressBar';
import { Spinner } from './components/Spinner';
import { TestSession } from './components/TestSession';
import { GrammarDeepDiveModal } from './components/GrammarDeepDiveModal';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const INITIAL_PROFILE: UserProfile = {
  currentLevel: 'B1', // Default starting assumption
  history: [],
  weaknesses: []
};

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('dashboard');
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [lastResult, setLastResult] = useState<TestResult | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Deep Dive State
  const [isDeepDiveOpen, setIsDeepDiveOpen] = useState(false);
  const [isDeepDiveLoading, setIsDeepDiveLoading] = useState(false);
  const [deepDiveContent, setDeepDiveContent] = useState<DeepDiveContent | null>(null);

  // Load profile from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('c1_grammar_coach_profile');
    if (saved) {
      setProfile(JSON.parse(saved));
    }
  }, []);

  // Save profile to local storage on change
  useEffect(() => {
    localStorage.setItem('c1_grammar_coach_profile', JSON.stringify(profile));
  }, [profile]);

  const handleStartTest = async () => {
    setIsLoading(true);
    setLoadingMessage("Gemini is analyzing your history and generating a personalized test (Thinking Mode)...");
    try {
      const questions = await generateTest(profile);
      setCurrentQuestions(questions);
      setView('test');
    } catch (error) {
      alert("Failed to generate test. Please check your API key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitTest = async (answers: Record<string, string>) => {
    setIsLoading(true);
    setLoadingMessage("Gemini is grading your test and analyzing your grammar usage (Thinking Mode)...");
    try {
      const result = await evaluateTest(currentQuestions, answers, profile.history);
      
      setLastResult(result);
      
      // Update profile
      setProfile(prev => {
        // Simple logic to only update level if enough evidence (here just taking the latest for demo)
        const newLevel = result.levelEstimate;
        
        // Merge weaknesses (simple unique set)
        const newWeaknesses = Array.from(new Set([...prev.weaknesses, ...result.identifiedWeaknesses]));
        
        return {
          ...prev,
          currentLevel: newLevel,
          weaknesses: newWeaknesses,
          history: [...prev.history, result]
        };
      });

      setView('results');
    } catch (error) {
      alert("Failed to submit test. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDeepDive = async (topic: string) => {
    setIsDeepDiveOpen(true);
    setIsDeepDiveLoading(true);
    setDeepDiveContent(null);
    try {
      const content = await getGrammarDeepDive(topic);
      setDeepDiveContent(content);
    } catch (error) {
      alert("Failed to load lesson content.");
      setIsDeepDiveOpen(false);
    } finally {
      setIsDeepDiveLoading(false);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
        <p className="text-gray-600 mb-6">Let's continue your journey to C1 mastery.</p>
        <ProgressBar currentLevel={profile.currentLevel} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Focus Areas</h3>
          {profile.weaknesses.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.weaknesses.slice(-5).map((w, i) => (
                <span key={i} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                  {w}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No specific weaknesses identified yet. Take a test to find out!</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center">
           <div className="text-center">
              <p className="text-sm text-gray-500 mb-1">Tests Completed</p>
              <p className="text-4xl font-bold text-indigo-600">{profile.history.length}</p>
           </div>
        </div>
      </div>

      <div className="flex justify-center mt-8">
        <button
          onClick={handleStartTest}
          className="bg-indigo-600 text-white text-lg font-bold px-10 py-4 rounded-full shadow-lg hover:bg-indigo-700 transform hover:scale-105 transition-all flex items-center gap-3"
        >
          <span>Start New Assessment</span>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>

      {profile.history.length > 0 && (
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mt-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Progress History</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={profile.history.slice(-10)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(tick) => new Date(tick).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                    tick={{fontSize: 12, fill: '#6b7280'}}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    tick={{fontSize: 12, fill: '#6b7280'}} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                  />
                  <Bar dataKey="score" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
         </div>
      )}
    </div>
  );

  const renderResults = () => {
    if (!lastResult) return null;
    return (
      <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white p-8 rounded-2xl shadow-md border-t-4 border-indigo-600">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Test Results</h2>
              <p className="text-gray-500 mt-1">Completed on {new Date(lastResult.timestamp).toLocaleString()}</p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center gap-4">
              <div className="text-center px-6 py-2 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase font-bold">Level</p>
                <p className="text-2xl font-bold text-indigo-600">{lastResult.levelEstimate}</p>
              </div>
              <div className="text-center px-6 py-2 bg-indigo-50 rounded-lg">
                <p className="text-xs text-indigo-500 uppercase font-bold">Score</p>
                <p className="text-3xl font-bold text-indigo-700">{lastResult.score}%</p>
              </div>
            </div>
          </div>
          
          <div className="prose prose-indigo max-w-none bg-indigo-50/50 p-6 rounded-xl">
             <h3 className="text-lg font-semibold text-indigo-900 m-0 mb-2">Examiner Feedback</h3>
             <p className="text-gray-800 m-0">{lastResult.overallFeedback}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-800 ml-1">Detailed Analysis</h3>
          {lastResult.results.map((res, idx) => (
            <div key={idx} className={`bg-white p-6 rounded-xl border-l-4 shadow-sm ${res.isCorrect ? 'border-green-500' : 'border-red-500'}`}>
              <div className="flex flex-col md:flex-row justify-between md:items-start mb-2 gap-2">
                <div>
                  <h4 className="font-semibold text-gray-700">Question {idx + 1}</h4>
                </div>
                <div className="flex items-center gap-2">
                   {res.grammarTopic && (
                    <button 
                      onClick={() => handleOpenDeepDive(res.grammarTopic)}
                      className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wide rounded-full hover:bg-indigo-200 transition-colors flex items-center gap-1 group"
                    >
                      <span>{res.grammarTopic}</span>
                      <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                    </button>
                  )}
                  <span className={`px-2 py-1 rounded text-xs font-bold ${res.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {res.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
              </div>
              
              <div className="mb-4">
                 <p className="text-sm text-gray-500 mb-1">Your Answer:</p>
                 <p className="font-medium text-gray-900 bg-gray-50 p-2 rounded">{res.userAnswer}</p>
              </div>

              {!res.isCorrect && (
                <div className="mb-4">
                   <p className="text-sm text-gray-500 mb-1">Correct Answer:</p>
                   <p className="font-medium text-green-700 bg-green-50 p-2 rounded">{res.correctAnswer}</p>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 leading-relaxed">
                  <strong className="text-gray-900">Explanation:</strong> {res.explanation}
                </p>
                {res.grammarTopic && (
                  <button 
                    onClick={() => handleOpenDeepDive(res.grammarTopic)}
                    className="mt-3 text-sm text-indigo-600 font-semibold hover:text-indigo-800 hover:underline flex items-center gap-1"
                  >
                    Learn more about {res.grammarTopic}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center pt-6">
          <button
            onClick={() => setView('dashboard')}
            className="px-8 py-3 bg-gray-800 text-white rounded-full font-bold hover:bg-gray-900 transition-colors shadow-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('dashboard')}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">C1</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900">Grammar Coach</span>
          </div>
          {view !== 'dashboard' && (
            <button 
              onClick={() => setView('dashboard')}
              className="text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors"
            >
              Cancel / Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {isLoading ? (
          <Spinner message={loadingMessage} />
        ) : (
          <>
            {view === 'dashboard' && renderDashboard()}
            {view === 'test' && (
              <TestSession 
                questions={currentQuestions} 
                onSubmit={handleSubmitTest} 
                isSubmitting={isLoading} 
              />
            )}
            {view === 'results' && renderResults()}
          </>
        )}
      </main>

      {/* Deep Dive Modal */}
      {isDeepDiveOpen && (
        <GrammarDeepDiveModal 
          content={deepDiveContent}
          isLoading={isDeepDiveLoading}
          onClose={() => setIsDeepDiveOpen(false)}
        />
      )}
    </div>
  );
};

export default App;