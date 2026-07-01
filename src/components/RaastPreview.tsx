import React, { forwardRef } from 'react';
import { RaastData } from '../types';

interface RaastPreviewProps {
  data: RaastData;
}

const RaastPreview = forwardRef<HTMLDivElement, RaastPreviewProps>(({ data }, ref) => {
  const fields = [
    { key: 'receivedAmount', val: `Rs. ${data.receivedAmount}` },
    { key: 'sentAmount', val: `Rs. ${data.sentAmount}` },
    { key: 'date', val: data.date },
    { key: 'transactionStatus', val: data.transactionStatus },
    { key: 'box1Label', val: data.box1Label },
    { key: 'box1Value', val: data.box1Value },
    { key: 'box2Label', val: data.box2Label },
    { key: 'box2Value', val: data.box2Value },
    { key: 'box3Label', val: data.box3Label },
    { key: 'box3Value', val: data.box3Value },
    { key: 'box4Label', val: data.box4Label },
    { key: 'box4Value', val: data.box4Value },
    { key: 'paymentType', val: data.paymentType },
  ];

  return (
    <div className="w-full flex justify-center py-2 px-1">
      {/* Outer Phone Mockup Frame */}
      <div className="relative w-full max-w-[395px] shadow-2xl border border-gray-300 overflow-hidden rounded-[40px] bg-[#121212] p-1.5 ring-8 ring-slate-800/10">
        
        {/* Notch */}
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-32 h-5 bg-[#121212] rounded-b-2xl z-30 flex items-center justify-center">
          <div className="w-12 h-1.5 bg-slate-800 rounded-full mb-1" />
        </div>

        {/* Top Status Bar */}
        <div className="absolute top-3 left-0 right-0 px-6 flex justify-between items-center z-20 text-[10.5px] font-bold text-white/95">
          <span>11:23 AM</span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] uppercase tracking-wide px-1 py-0.2 bg-white/10 rounded font-mono">VoLTE</span>
            <span className="text-[9px] uppercase tracking-wide">4G</span>
            <div className="w-5 h-2.5 border border-white/40 rounded-sm p-0.5 flex items-center">
              <div className="w-full h-full bg-white rounded-2xs" />
            </div>
          </div>
        </div>

        {/* Live Device Screen Canvas */}
        <div 
          ref={ref}
          id="raast-preview-container"
          className="relative w-full aspect-[430/932] bg-white overflow-hidden rounded-[34px] flex flex-col select-none"
          style={{ width: '100%', maxWidth: '380px' }}
        >
          {/* Base Image Background */}
          <img 
            src={data.bgImage || '/new.png'} 
            alt="Raast Template" 
            className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-0"
            referrerPolicy="no-referrer"
          />

          {/* Dynamic Interactive Overlays */}
          <div className="absolute inset-0 w-full h-full z-10">
            {fields.map(({ key, val }) => {
              const style = data.fieldStyles[key];
              if (!style) return null;

              // Position calculations based on alignment
              const leftVal = `${style.x}%`;
              const topVal = `${style.y}%`;

              // Mask sizing and rendering
              const maskStyle: React.CSSProperties = {
                position: 'absolute',
                left: leftVal,
                top: topVal,
                width: `${style.maskW}px`,
                height: `${style.maskH}px`,
                backgroundColor: style.maskColor || '#ffffff',
                transform: style.align === 'center' ? 'translate(-50%, -50%)' : 'translate(0, -50%)',
                zIndex: 1,
              };

              // Text style
              const textStyle: React.CSSProperties = {
                position: 'absolute',
                left: leftVal,
                top: topVal,
                fontSize: `${style.size}px`,
                color: style.color,
                fontWeight: style.bold ? '800' : '400',
                fontFamily: 'Inter, system-ui, sans-serif',
                textAlign: style.align,
                transform: style.align === 'center' ? 'translate(-50%, -50%)' : 'translate(0, -50%)',
                zIndex: 2,
                whiteSpace: 'nowrap',
                lineHeight: 1,
              };

              return (
                <React.Fragment key={key}>
                  {/* Mask Box to cover up the original background values */}
                  <div style={maskStyle} />
                  
                  {/* Text Layer with custom alignment, color and size */}
                  <div style={textStyle}>
                    {val}
                  </div>
                </React.Fragment>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
});

RaastPreview.displayName = 'RaastPreview';
export default RaastPreview;
