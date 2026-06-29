import React from 'react';

interface JazzCashLogoProps {
  className?: string;
  height?: number;
}

export default function JazzCashLogo({ className = '', height = 48 }: JazzCashLogoProps) {
  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <img
        src="/eps.png"
        alt="JazzCash Official Logo"
        style={{ height: `${height}px` }}
        className="object-contain w-auto"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}
