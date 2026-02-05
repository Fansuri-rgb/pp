
import React, { useState, useEffect, useCallback } from 'react';
import Game from './components/Game';
import Menu from './components/Menu';
import Overlay from './components/Overlay';
import { GameState } from './types';
import { getDeathMessage } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [deathNote, setDeathNote] = useState("");
  const [loadingDeathNote, setLoadingDeathNote] = useState(false);

  const startGame = () => {
    setGameState('PLAYING');
    setScore(0);
    setKills(0);
    setDeathNote("");
  };

  const endGame = useCallback(async (finalScore: number, finalKills: number) => {
    setScore(finalScore);
    setKills(finalKills);
    setGameState('GAMEOVER');
    setLoadingDeathNote(true);
    
    const note = await getDeathMessage(finalScore, finalKills);
    setDeathNote(note);
    setLoadingDeathNote(false);
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden flex items-center justify-center">
      {gameState === 'MENU' && <Menu onStart={startGame} />}
      
      {gameState === 'PLAYING' && (
        <Game onGameOver={endGame} />
      )}

      {gameState === 'GAMEOVER' && (
        <Overlay 
          score={score} 
          kills={kills} 
          deathNote={deathNote} 
          loading={loadingDeathNote}
          onRestart={startGame} 
        />
      )}
    </div>
  );
};

export default App;
