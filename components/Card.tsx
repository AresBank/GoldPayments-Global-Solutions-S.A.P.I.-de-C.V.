
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`relative p-px rounded-xl overflow-hidden ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-r from-[#D4AF37] via-yellow-200 to-[#D4AF37] animate-pulse"></div>
        <div className="relative bg-[#0A0A0A]/90 backdrop-blur-md rounded-xl p-6 h-full">
            {children}
        </div>
    </div>
  );
};

export default Card;
