import React, { useState } from 'react';
import { DeepDiveContent } from '../types';

interface GrammarDeepDiveModalProps {
  content: DeepDiveContent | null;
  isLoading: boolean;
  onClose: () => void;
}

export const GrammarDeepDiveModal: React.FC<GrammarDeepDiveModalProps> = ({ content, isLoading, onClose }) => {
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);

  // Reset local state when content changes
  React.useEffect(() => {
    setQuizSelected(null);
    setShowQuizResult(false);
  }, [content]);

  if (!content && !isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white px-6 py-4 border-b flex justify-between items-center z-10">
          <h2 className="text-2xl font-bold text-gray-900">
            {isLoading ? "Consulting Professor..." : content?.topic}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
              <p className="text-gray-500 font-medium">Preparing your grammar lesson...</p>
            </div>
          ) : content ? (
            <div className="space-y-8">
              {/* Definition */}
              <section className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wide mb-2">Concept</h3>
                <p className="text-gray-800 text-lg leading-relaxed">{content.definition}</p>
              </section>

              {/* Examples */}
              <section>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm">✓</span>
                  Common Mistakes & Corrections
                </h3>
                <div className="space-y-4">
                  {content.examples.map((ex, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-red-500 uppercase">Incorrect</span>
                        <p className="text-gray-600 line-through decoration-red-400">{ex.incorrect}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-green-600 uppercase">Correct</span>
                        <p className="text-gray-900 font-medium">{ex.correct}</p>
                      </div>
                      <div className="md:col-span-2 mt-2 pt-2 border-t border-gray-200">
                        <p className="text-sm text-gray-500 italic"><span className="font-semibold">Why:</span> {ex.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Pro Tip */}
              <section className="bg-amber-50 p-5 rounded-xl border border-amber-100 flex gap-4">
                <div className="text-2xl">💡</div>
                <div>
                  <h3 className="font-bold text-amber-900 mb-1">Examiner's Pro Tip</h3>
                  <p className="text-amber-800">{content.proTip}</p>
                </div>
              </section>

              {/* Mini Quiz */}
              <section className="border-t pt-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Check</h3>
                <div className="bg-white border-2 border-indigo-50 rounded-xl overflow-hidden">
                  <div className="p-5 bg-indigo-50/30">
                    <p className="font-medium text-lg text-gray-800">{content.quiz.question}</p>
                  </div>
                  <div className="p-4 space-y-2">
                    {content.quiz.options.map((option, idx) => (
                      <button
                        key={idx}
                        disabled={showQuizResult}
                        onClick={() => {
                          setQuizSelected(idx);
                          setShowQuizResult(true);
                        }}
                        className={`w-full text-left p-3 rounded-lg border transition-all flex justify-between items-center ${
                          showQuizResult 
                            ? idx === content.quiz.correctIndex 
                              ? 'bg-green-50 border-green-500 text-green-900'
                              : idx === quizSelected 
                                ? 'bg-red-50 border-red-500 text-red-900'
                                : 'bg-gray-50 border-gray-200 text-gray-400'
                            : 'hover:bg-indigo-50 border-gray-200 hover:border-indigo-300'
                        }`}
                      >
                        <span>{option}</span>
                        {showQuizResult && idx === content.quiz.correctIndex && (
                          <span className="text-green-600 font-bold">✓</span>
                        )}
                        {showQuizResult && idx === quizSelected && idx !== content.quiz.correctIndex && (
                          <span className="text-red-500 font-bold">✗</span>
                        )}
                      </button>
                    ))}
                  </div>
                  {showQuizResult && (
                    <div className="p-4 bg-gray-50 border-t border-gray-100 animate-in slide-in-from-top-2">
                      <p className="text-sm text-gray-600">
                        <span className="font-bold">Explanation:</span> {content.quiz.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};