
import React, { useRef, useEffect, useState } from 'react';
import { Player, Enemy, Bullet, Vector, Particle } from '../types';

interface GameProps {
  onGameOver: (score: number, kills: number) => void;
}

const Game: React.FC<GameProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stats, setStats] = useState({ health: 100, stamina: 100, score: 0, kills: 0 });
  
  // Game State Refs (avoiding re-renders)
  const playerRef = useRef<Player>({
    id: 'player',
    pos: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
    radius: 15,
    speed: 3.5,
    color: '#3b82f6',
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    angle: 0
  });

  const keys = useRef<{ [key: string]: boolean }>({});
  const mouse = useRef<Vector>({ x: 0, y: 0 });
  const enemies = useRef<Enemy[]>([]);
  const bullets = useRef<Bullet[]>([]);
  const particles = useRef<Particle[]>([]);
  const scoreRef = useRef(0);
  const killsRef = useRef(0);
  const frameRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const enemySpawnTimer = useRef(0);
  const difficultyRef = useRef(1.0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keys.current[e.code] = true;
    const handleKeyUp = (e: KeyboardEvent) => keys.current[e.code] = false;
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };
    const handleClick = () => {
        // Fire bullet
        const p = playerRef.current;
        const dx = mouse.current.x - p.pos.x;
        const dy = mouse.current.y - p.pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        bullets.current.push({
            id: Math.random().toString(),
            pos: { ...p.pos },
            radius: 4,
            speed: 10,
            color: '#fde047',
            damage: 25,
            life: 100,
            velocity: {
                x: (dx / dist) * 10,
                y: (dy / dist) * 10
            }
        });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleClick);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const spawnEnemy = () => {
      const side = Math.floor(Math.random() * 4);
      let x, y;
      const margin = 50;
      if (side === 0) { x = Math.random() * canvas.width; y = -margin; }
      else if (side === 1) { x = canvas.width + margin; y = Math.random() * canvas.height; }
      else if (side === 2) { x = Math.random() * canvas.width; y = canvas.height + margin; }
      else { x = -margin; y = Math.random() * canvas.height; }

      enemies.current.push({
        id: Math.random().toString(),
        pos: { x, y },
        radius: 12 + Math.random() * 8,
        speed: (1.5 + Math.random() * 1.5) * difficultyRef.current,
        color: '#7f1d1d',
        damage: 10,
        lastHitTime: 0
      });
    };

    const createBloodSplatter = (pos: Vector, color: string = '#991b1b') => {
        for (let i = 0; i < 8; i++) {
            particles.current.push({
                pos: { ...pos },
                vel: { x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.5) * 4 },
                life: 30 + Math.random() * 20,
                maxLife: 50,
                color,
                size: 2 + Math.random() * 3
            });
        }
    };

    const update = (time: number) => {
      const dt = (time - lastTimeRef.current) / 16;
      lastTimeRef.current = time;
      frameRef.current++;

      // Difficulty increases
      difficultyRef.current += 0.0001;
      
      const p = playerRef.current;
      
      // Movement
      let moveX = 0;
      let moveY = 0;
      if (keys.current['KeyW']) moveY -= 1;
      if (keys.current['KeyS']) moveY += 1;
      if (keys.current['KeyA']) moveX -= 1;
      if (keys.current['KeyD']) moveX += 1;

      const isSprinting = keys.current['ShiftLeft'] && p.stamina > 0;
      const currentSpeed = (isSprinting ? p.speed * 1.8 : p.speed) * dt;
      
      if (moveX !== 0 || moveY !== 0) {
        const mag = Math.sqrt(moveX * moveX + moveY * moveY);
        p.pos.x += (moveX / mag) * currentSpeed;
        p.pos.y += (moveY / mag) * currentSpeed;

        if (isSprinting) {
            p.stamina = Math.max(0, p.stamina - 0.5 * dt);
        } else {
            p.stamina = Math.min(p.maxStamina, p.stamina + 0.2 * dt);
        }
      } else {
        p.stamina = Math.min(p.maxStamina, p.stamina + 0.3 * dt);
      }

      // Bound player
      p.pos.x = Math.max(p.radius, Math.min(canvas.width - p.radius, p.pos.x));
      p.pos.y = Math.max(p.radius, Math.min(canvas.height - p.radius, p.pos.y));

      // Angle to mouse
      p.angle = Math.atan2(mouse.current.y - p.pos.y, mouse.current.x - p.pos.x);

      // Enemies
      enemySpawnTimer.current += dt;
      if (enemySpawnTimer.current > Math.max(20, 100 - (difficultyRef.current * 10))) {
        spawnEnemy();
        enemySpawnTimer.current = 0;
      }

      enemies.current.forEach((e, idx) => {
        const dx = p.pos.x - e.pos.x;
        const dy = p.pos.y - e.pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Move towards player
        e.pos.x += (dx / dist) * e.speed * dt;
        e.pos.y += (dy / dist) * e.speed * dt;

        // Collision with player
        if (dist < p.radius + e.radius) {
            if (time - e.lastHitTime > 1000) {
                p.health -= e.damage;
                e.lastHitTime = time;
                createBloodSplatter(p.pos, '#dc2626');
                if (p.health <= 0) {
                    onGameOver(Math.floor(scoreRef.current), killsRef.current);
                }
            }
        }
      });

      // Bullets
      bullets.current = bullets.current.filter(b => {
        b.pos.x += b.velocity.x * dt;
        b.pos.y += b.velocity.y * dt;
        b.life -= dt;

        let hit = false;
        enemies.current = enemies.current.filter(e => {
            const dx = b.pos.x - e.pos.x;
            const dy = b.pos.y - e.pos.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < b.radius + e.radius) {
                hit = true;
                killsRef.current++;
                scoreRef.current += 10;
                createBloodSplatter(e.pos);
                return false;
            }
            return true;
        });

        return b.life > 0 && !hit;
      });

      // Particles
      particles.current = particles.current.filter(pa => {
          pa.pos.x += pa.vel.x * dt;
          pa.pos.y += pa.vel.y * dt;
          pa.life -= dt;
          return pa.life > 0;
      });

      scoreRef.current += 0.1 * dt;
      setStats({ 
          health: Math.max(0, Math.floor(p.health)), 
          stamina: Math.floor(p.stamina), 
          score: Math.floor(scoreRef.current),
          kills: killsRef.current
      });

      draw();
      requestAnimationFrame(update);
    };

    const draw = () => {
      const p = playerRef.current;
      
      // Clear with dark atmospheric gradient
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Environment detail (scary ground)
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 100) {
          ctx.beginPath();
          ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height);
          ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 100) {
          ctx.beginPath();
          ctx.moveTo(0, j); ctx.lineTo(canvas.width, j);
          ctx.stroke();
      }

      // Draw Particles
      particles.current.forEach(pa => {
          ctx.globalAlpha = pa.life / pa.maxLife;
          ctx.fillStyle = pa.color;
          ctx.beginPath();
          ctx.arc(pa.pos.x, pa.pos.y, pa.size, 0, Math.PI * 2);
          ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // Draw Enemies
      enemies.current.forEach(e => {
        ctx.fillStyle = e.color;
        // Pulse effect for enemies
        const s = e.radius + Math.sin(frameRef.current * 0.1) * 2;
        ctx.beginPath();
        ctx.arc(e.pos.x, e.pos.y, s, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(e.pos.x - 4, e.pos.y - 2, 2, 0, Math.PI * 2);
        ctx.arc(e.pos.x + 4, e.pos.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Bullets
      bullets.current.forEach(b => {
        ctx.fillStyle = b.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = b.color;
        ctx.beginPath();
        ctx.arc(b.pos.x, b.pos.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Draw Player
      ctx.save();
      ctx.translate(p.pos.x, p.pos.y);
      ctx.rotate(p.angle);
      
      // Player Body
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      
      // Flashlight line
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(p.radius + 10, 0);
      ctx.stroke();
      ctx.restore();

      // Lighting Effect (The Horror Layer)
      // We use a radial gradient to simulate a flashlight and limited visibility
      const visibilityRadius = 250 + (p.stamina / p.maxStamina) * 50;
      const gradient = ctx.createRadialGradient(
        p.pos.x, p.pos.y, 50,
        p.pos.x, p.pos.y, visibilityRadius
      );
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(0.7, 'rgba(0,0,0,0.4)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.95)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Hard dark edges for pure horror feel
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      playerRef.current.pos = { x: canvas.width / 2, y: canvas.height / 2 };
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    requestAnimationFrame(update);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleClick);
      window.removeEventListener('resize', handleResize);
    };
  }, [onGameOver]);

  return (
    <div className="relative w-full h-full">
      <canvas ref={canvasRef} className="absolute inset-0" />
      
      {/* HUD */}
      <div className="absolute top-6 left-6 flex flex-col space-y-4 pointer-events-none select-none">
        <div className="flex flex-col">
            <span className="text-xs text-red-500 uppercase tracking-widest font-bold">Vitals</span>
            <div className="w-64 h-3 bg-red-950 border border-red-900 rounded overflow-hidden">
                <div 
                    className="h-full bg-red-600 transition-all duration-300"
                    style={{ width: `${stats.health}%` }}
                />
            </div>
        </div>
        
        <div className="flex flex-col">
            <span className="text-xs text-blue-500 uppercase tracking-widest font-bold">Adrenaline</span>
            <div className="w-64 h-2 bg-blue-950 border border-blue-900 rounded overflow-hidden">
                <div 
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${stats.stamina}%` }}
                />
            </div>
        </div>
      </div>

      <div className="absolute top-6 right-6 text-right pointer-events-none select-none">
        <div className="text-4xl horror-font text-red-700">{stats.score}</div>
        <div className="text-xs text-gray-500 uppercase">Survival Rank</div>
        <div className="mt-2 text-xl text-gray-400">{stats.kills} <span className="text-xs opacity-50">SHADOWS BANISHED</span></div>
      </div>

      {/* Vignette overlay */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.9)]" />
    </div>
  );
};

export default Game;
