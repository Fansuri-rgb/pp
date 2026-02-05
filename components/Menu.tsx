
import React from 'react';

interface MenuProps {
  onStart: () => void;
}

const Menu: React.FC<MenuProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-8 z-10 p-12 bg-black/80 border-2 border-red-900 rounded-lg shadow-[0_0_50px_rgba(153,27,27,0.4)]">
      <h1 className="text-8xl horror-font text-red-700 tracking-tighter animate-pulse">
        SHADOW'S GRASP
      </h1>
      <div className="text-gray-400 text-center max-w-md space-y-4">
        <p className="italic">"The light is failing. They are coming from the dark between the trees."</p>
        <div className="text-sm grid grid-cols-2 gap-4 border-t border-red-900/30 pt-4">
          <div><span className="text-red-600">WASD</span> to Move</div>
          <div><span className="text-red-600">MOUSE</span> to Aim</div>
          <div><span className="text-red-600">CLICK</span> to Shoot</div>
          <div><span className="text-red-600">SHIFT</span> to Sprint</div>
        </div>
      </div>
      <button 
        onClick={onStart}
        className="px-12 py-4 text-2xl bg-red-900 hover:bg-red-700 text-white rounded border border-red-500 transition-all duration-300 transform hover:scale-110 active:scale-95 shadow-[0_0_20px_rgba(153,27,27,0.6)]"
      >
        ENTER THE VOID
      </button>
    </div>
  );
};

export default Menu;
