import React, { ForwardRefRenderFunction } from 'react';
import { ReceiptData } from '../types';
import { maskPhoneNumber } from '../utils';
import JazzCashLogo from './JazzCashLogo';

interface ReceiptPreviewProps {
  data: ReceiptData;
  amountSize?: number;
}

// Title case formatter for receiver's name to match reference screenshot
const formatTitleCase = (str: string): string => {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const ReceiptPreview: ForwardRefRenderFunction<HTMLDivElement, ReceiptPreviewProps> = (
  { data, amountSize = 34 },
  ref
) => {
  const isJazzCash = data.walletType === 'JazzCash';
  const transferText = isJazzCash ? 'Transferred to JazzCash' : 'Transferred to Other Wallet';

  // Format amount to separate the main number and the decimal part
  const amountNum = parseFloat(data.amount) || 0;
  const formattedMain = amountNum.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  // Exactly match the spaced teeth in reference screenshot
  const tearNotches = Array.from({ length: 22 });

  return (
    <div className="w-full flex justify-center py-4 px-1">
      {/* Target receipt card wrapper for capture */}
      <div
        ref={ref}
        id="jazzcash-receipt-card"
        className="w-full max-w-[385px] bg-white overflow-hidden flex flex-col font-sans select-none relative shadow-xl pt-6 pb-6"
      >
        {/* Top Serrated Tear-off teeth pattern matching reference image perfectly */}
        <div className="absolute top-0 left-0 right-0 flex justify-between px-1.5 pointer-events-none overflow-hidden h-3">
          {tearNotches.map((_, i) => (
            <div
              key={`top-notch-${i}`}
              className="w-4 h-4 rounded-full bg-black -translate-y-1/2 shrink-0"
            />
          ))}
        </div>

        {/* Header Section */}
        <div className="flex flex-col items-center pt-5 pb-3 px-6 text-center">
          <h2 className="text-[23px] font-extrabold text-gray-900 tracking-tight font-sans leading-tight">
            Transaction Successful
          </h2>

          <p className="text-[12px] font-bold text-gray-800 mt-2.5 font-sans tracking-wide">
            TID: {data.tid}
          </p>

          <p className="text-[11px] font-medium text-gray-500 mt-1 font-sans">
            {data.dateTime}
          </p>
        </div>

        {/* Divider 1 */}
        <div className="px-6">
          <div className="w-full border-t border-[#E8E8E8]" />
        </div>

        {/* Amount Section */}
        <div className="flex flex-col items-center py-6 px-6 text-center">
          <div className="flex items-baseline justify-center font-sans font-black text-[#1C1C1C]">
            <span style={{ fontSize: `${amountSize}px` }} className="tracking-tight leading-none font-black">Rs.&nbsp;</span>
            <span style={{ fontSize: `${amountSize}px` }} className="tracking-tight leading-none font-black">{formattedMain}</span>
            <span style={{ fontSize: `${amountSize}px` }} className="tracking-tight leading-none font-black">.00</span>
          </div>

          <p className="text-[13px] font-bold text-[#5C5C5C] mt-3.5 font-sans tracking-wide">
            {transferText}
          </p>
        </div>

        {/* Divider 2 */}
        <div className="px-6">
          <div className="w-full border-t border-[#E8E8E8]" />
        </div>

        {/* Fee Section */}
        <div className="px-7 py-4.5 flex justify-between items-center">
          <span className="text-[13.5px] font-medium text-[#7E7E7E]">Fee</span>
          <span className="text-[13.5px] font-medium italic text-[#333333] font-sans">
            {data.fee || 'Rs. 0.00'}
          </span>
        </div>

        {/* Divider 3 */}
        <div className="px-6">
          <div className="w-full border-t border-[#E8E8E8]" />
        </div>

        {/* To Section */}
        <div className="px-7 py-4 flex justify-between items-start">
          <span className="text-[13.5px] font-medium text-[#7E7E7E] mt-0.5">To</span>
          <div className="flex flex-col items-end text-right">
            <span className="text-[14px] font-medium text-[#333333] tracking-wide font-sans">
              {data.receiverName || 'Receiver Name'}
            </span>
            <span className="text-[14px] font-medium text-[#555555] font-sans mt-0.5 tracking-wider">
              {data.receiverMobile ? maskPhoneNumber(data.receiverMobile) : '*******0000'}
            </span>
            <span className="text-[12px] font-semibold text-[#7E7E7E] mt-0.5 tracking-wide">
              {isJazzCash ? 'JazzCash' : 'Others'}
            </span>
          </div>
        </div>

        {/* Divider 4 */}
        <div className="px-6">
          <div className="w-full border-t border-[#E8E8E8]" />
        </div>

        {/* From Section */}
        <div className="px-7 py-4 flex justify-between items-start relative">
          <span className="text-[13.5px] font-medium text-[#7E7E7E] mt-0.5">From</span>
          <div className="flex flex-col items-end text-right">
            <span className="text-[14px] font-medium text-[#333333] uppercase tracking-wide font-sans">
              {data.senderName ? data.senderName.toUpperCase() : 'SENDER NAME'}
            </span>
            <span className="text-[14px] font-medium text-[#555555] font-sans mt-0.5 tracking-wider">
              {data.senderMobile || '03000000000'}
            </span>
          </div>
        </div>

        {/* Bottom Gray Footer Container with cut-out punch notches */}
        <div className="mt-5 relative bg-[#F5F5F5] pt-5 pb-5 px-6 flex items-center justify-center shrink-0">
          {/* Left punch notch cutout (matches page background to look transparent or black like receipt notches) */}
          <div className="absolute left-0 top-0 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-10" />
          {/* Right punch notch cutout */}
          <div className="absolute right-0 top-0 -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-black rounded-full z-10" />

          {/* Secure paid message and dynamic logo */}
          <div className="flex items-center gap-3.5 select-none">
            <span className="text-[12px] font-bold text-[#7E7E7E] tracking-tight">
              Securely paid via
            </span>
            
            {/* Embedded Official Logo */}
            <JazzCashLogo height={38} className="relative -top-0.5" />
          </div>
        </div>

        {/* Bottom Serrated Tear-off teeth pattern */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between px-1.5 pointer-events-none overflow-hidden h-3">
          {tearNotches.map((_, i) => (
            <div
              key={`bottom-notch-${i}`}
              className="w-4 h-4 rounded-full bg-black translate-y-1/2 shrink-0"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.forwardRef(ReceiptPreview);
