
import React from 'react';

interface OverlayProps {
  score: number;
  kills: number;
  deathNote: string;
  loading: boolean;
  onRestart: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ score, kills, deathNote, loading, onRestart }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 z-10 p-12 bg-black/90 text-white text-center">
      <h2 className="text-7xl horror-font text-red-600 mb-4">YOU PERISHED</h2>
      
      <div className="space-y-2">
        <p className="text-2xl">Final Score: <span className="text-red-500">{score}</span></p>
        <p className="text-xl">Shadows Banished: <span className="text-red-500">{kills}</span></p>
      </div>

      <div className="max-w-lg min-h-[100px] flex items-center justify-center">
        {loading ? (
          <div className="flex items-center space-x-2 text-gray-500 italic">
            <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            <span>Recording your final moments...</span>
          </div>
        ) : (
          <p className="text-lg italic text-gray-300 border-l-4 border-red-900 pl-4 py-2 bg-red-950/20">
            "{deathNote}"
          </p>
        )}
      </div>

      <button 
        onClick={onRestart}
        className="mt-8 px-10 py-3 bg-transparent border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-colors duration-300"
      >
        TRY TO SURVIVE AGAIN
      </button>
    </div>
  );
};

export default Overlay;
