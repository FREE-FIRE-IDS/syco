import React, { useState, useEffect } from 'react';

interface JazzCashLogoProps {
  className?: string;
  height?: number;
}

export default function JazzCashLogo({ className = '', height = 48 }: JazzCashLogoProps) {
  const [logoBase64, setLogoBase64] = useState<string>('');

  useEffect(() => {
    // Convert local /eps.png to Base64 to bypass any CORS restrictions in html2canvas screenshot captures
    fetch('/eps.png')
      .then((res) => res.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setLogoBase64(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      })
      .catch((err) => {
        console.error('Failed to pre-load logo as base64', err);
      });
  }, []);

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <img
        src={logoBase64 || "/eps.png"}
        alt="JazzCash Official Logo"
        style={{ height: `${height}px` }}
        className="object-contain w-auto"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}
