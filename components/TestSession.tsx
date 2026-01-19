import React, { useState } from 'react';
import { Question, QuestionType } from '../types';

interface TestSessionProps {
  questions: Question[];
  onSubmit: (answers: Record<string, string>) => void;
  isSubmitting: boolean;
}

export const TestSession: React.FC<TestSessionProps> = ({ questions, onSubmit, isSubmitting }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(answers);
  };

  const isFormValid = questions.every(q => answers[q.id] && answers[q.id].trim().length > 0);

  if (isSubmitting) {
    return null; // Parent handles loading state visualization
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">C1 Assessment Test</h2>
      <p className="text-gray-600 mb-8 bg-blue-50 p-4 rounded-lg border border-blue-100">
        Answer the following questions to the best of your ability. The system uses AI to analyze your grammar depth, so try to use advanced structures where possible in open-ended answers.
      </p>

      <form onSubmit={handleSubmit} className="space-y-8">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
            <div className="flex items-start gap-4">
              <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 font-bold text-sm">
                {index + 1}
              </span>
              <div className="flex-grow">
                <p className="text-lg font-medium text-gray-800 mb-2">{q.text}</p>
                {q.context && <p className="text-sm text-gray-500 mb-4 italic">{q.context}</p>}

                {q.type === QuestionType.MultipleChoice && q.options && (
                  <div className="space-y-3 mt-4">
                    {q.options.map((option) => (
                      <label key={option} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${answers[q.id] === option ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                        <input
                          type="radio"
                          name={q.id}
                          value={option}
                          checked={answers[q.id] === option}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                        />
                        <span className="ml-3 text-gray-700">{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === QuestionType.FillBlank && (
                  <div className="mt-4">
                    <input
                      type="text"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="Type your answer here..."
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    />
                  </div>
                )}

                {q.type === QuestionType.Correction && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-500 mb-2">Rewrite the sentence correctly:</p>
                    <textarea
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      rows={2}
                      placeholder="Type the corrected sentence..."
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        <div className="sticky bottom-6 flex justify-end">
          <button
            type="submit"
            disabled={!isFormValid}
            className={`px-8 py-3 rounded-full font-bold text-white shadow-lg transform transition-all 
              ${isFormValid 
                ? 'bg-indigo-600 hover:bg-indigo-700 hover:scale-105' 
                : 'bg-gray-400 cursor-not-allowed'}`}
          >
            Submit Test
          </button>
        </div>
      </form>
    </div>
  );
};