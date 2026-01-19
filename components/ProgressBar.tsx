import React from 'react';

interface ProgressBarProps {
  currentLevel: string;
}

const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentLevel }) => {
  const currentIndex = levels.indexOf(currentLevel) !== -1 ? levels.indexOf(currentLevel) : 0;
  const progress = ((currentIndex + 1) / levels.length) * 100;

  return (
    <div className="w-full">
      <div className="flex justify-between mb-1">
        <span className="text-base font-medium text-indigo-700">Target: C1 Proficiency</span>
        <span className="text-sm font-medium text-indigo-700">{currentLevel}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-4">
        <div 
          className="bg-indigo-600 h-4 rounded-full transition-all duration-1000 ease-out" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <div className="flex justify-between mt-2 text-xs text-gray-500">
        {levels.map((lvl) => (
          <span key={lvl} className={`${lvl === currentLevel ? 'font-bold text-indigo-600' : ''}`}>{lvl}</span>
        ))}
      </div>
    </div>
  );
};