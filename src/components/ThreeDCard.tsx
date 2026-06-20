import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';

interface ThreeDCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
  glowColor?: string;
  id?: string;
}

export const ThreeDCard: React.FC<ThreeDCardProps> = ({
  children,
  className = '',
  onClick,
  maxTilt = 8,
  glowColor = 'rgba(124, 58, 237, 0.15)',
  id
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Relative percentage offsets (-0.5 to 0.5)
    const xPct = x / rect.width - 0.5;
    const yPct = y / rect.height - 0.5;

    setRotate({
      x: -yPct * maxTilt,
      y: xPct * maxTilt
    });

    // Radial light reflection shine position
    setGlowPos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div
      id={id}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative rounded-3xl transition-all duration-300 transform-style-3d cursor-pointer ${className}`}
      style={{
        transform: isHovered 
          ? `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(1.02, 1.02, 1.02)` 
          : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
        boxShadow: isHovered 
          ? '0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 40px 2px rgba(124, 58, 237, 0.15)'
          : '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
        transition: isHovered ? 'none' : 'all 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
      }}
    >
      {/* Dynamic Interactive Shine layer */}
      <div 
        className="absolute inset-0 rounded-3xl pointer-events-none opacity-0 transition-opacity duration-300 z-10"
        style={{
          opacity: isHovered ? 0.6 : 0,
          background: `radial-gradient(circle 180px at ${glowPos.x}% ${glowPos.y}%, ${glowColor}, transparent 80%)`,
        }}
      />
      
      {/* 3D Depth inset wrapper */}
      <div className="relative z-20 h-full w-full">
        {children}
      </div>
    </div>
  );
};
