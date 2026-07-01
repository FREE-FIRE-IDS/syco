import React, { useRef, useState } from 'react';
import { 
  X, 
  Download, 
  Share2, 
  Copy, 
  Check, 
  CheckCircle, 
  ShieldCheck, 
  ExternalLink,
  Smartphone,
  Info,
  Calendar,
  Hash,
  Activity,
  User,
  CreditCard,
  Printer
} from 'lucide-react';
import { Transaction } from '../types';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { replaceOklchInString } from '../utils';

interface ReceiptDetailsModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

export default function ReceiptDetailsModal({
  transaction,
  onClose,
  triggerToast
}: ReceiptDetailsModalProps) {
  const receiptRenderRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!transaction) return null;

  // Masking helpers for extra polish
  const maskAccount = (acc: string) => {
    if (!acc) return 'N/A';
    if (acc.length <= 8) return acc;
    return `${acc.substring(0, 4)}****${acc.substring(acc.length - 4)}`;
  };

  const handleCopyText = () => {
    const text = `
----- RAAST TRANSACTION RECEIPT -----
Status: ${transaction.status}
Transaction ID: ${transaction.tid}
Amount: Rs. ${transaction.amount.toFixed(2)}
Date & Time: ${transaction.date} | ${transaction.time}
Sender Name: ${transaction.senderName}
Sender Account: ${transaction.senderAccount}
Receiver Name: ${transaction.receiverName}
Receiver Account: ${transaction.receiverAccount}
Payment Method: ${transaction.paymentMethod}
Remarks: ${transaction.remarks}
-------------------------------------
Generated securely via RAAST digital core.
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    triggerToast('Receipt raw details copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Raast Transaction Receipt',
          text: `Rs. ${transaction.amount.toFixed(2)} sent to ${transaction.receiverName} successfully on ${transaction.date}. TID: ${transaction.tid}`,
          url: window.location.href,
        });
        triggerToast('Receipt shared successfully!', 'success');
      } catch (err) {
        // user cancelled or failed
        handleCopyText();
      }
    } else {
      handleCopyText();
    }
  };

  const handleDownload = async (format: 'PNG' | 'PDF') => {
    if (!receiptRenderRef.current) return;
    setDownloading(true);
    triggerToast(`Rendering high-resolution ${format} asset...`, 'info');

    try {
      // Small timeout to allow render states to settle
      await new Promise((resolve) => setTimeout(resolve, 300));

      const element = receiptRenderRef.current;
      const canvas = await html2canvas(element, {
        scale: 3, // High-DPI render
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Sanitize oklch colors inside cloned doc
          try {
            const elements = Array.from(clonedDoc.getElementsByTagName('*'));
            elements.forEach((el) => {
              const htmlEl = el as HTMLElement;
              if (htmlEl.style && htmlEl.style.cssText && htmlEl.style.cssText.toLowerCase().includes('oklch')) {
                htmlEl.style.cssText = replaceOklchInString(htmlEl.style.cssText);
              }
            });
          } catch (e) {
            console.error(e);
          }
        }
      });

      const dataUrl = canvas.toDataURL('image/png');

      if (format === 'PNG') {
        const link = document.createElement('a');
        link.download = `receipt_${transaction.tid}.png`;
        link.href = dataUrl;
        link.click();
        triggerToast('Receipt saved to downloads folder!', 'success');
      } else {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210; // A4 width
        const pageHeight = 297; // A4 height
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        pdf.save(`receipt_${transaction.tid}.pdf`);
        triggerToast('Receipt compiled as PDF successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      triggerToast('Render failed. Please try again.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="relative w-full max-w-[500px] bg-slate-900 rounded-[32px] border border-slate-800 shadow-2xl flex flex-col my-8">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="font-extrabold text-sm text-white uppercase tracking-wider">
              Transaction Receipt
            </h2>
            <p className="text-[10px] text-gray-400 font-medium">View, share, and export secure proof of transfer</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-gray-400 hover:text-white rounded-full transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Outer Actions bar */}
        <div className="grid grid-cols-3 gap-2 px-6 py-3 bg-slate-950/40 border-b border-slate-800 shrink-0">
          <button
            type="button"
            onClick={handleShare}
            className="py-2 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700/50"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={() => handleDownload('PNG')}
            disabled={downloading}
            className="py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save PNG</span>
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={() => handleDownload('PDF')}
            className="py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print PDF</span>
          </button>
        </div>

        {/* Scrollable container for receipt preview */}
        <div className="p-6 overflow-y-auto max-h-[60vh] flex justify-center bg-slate-950/20">
          
          {/* Printable Receipt Card Body */}
          <div 
            ref={receiptRenderRef}
            id="render-receipt-box"
            className="w-full max-w-[360px] bg-white text-gray-800 p-6 rounded-3xl shadow-lg border border-gray-100 flex flex-col text-left font-sans select-text relative"
          >
            {/* Watermark brand icon */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none overflow-hidden">
              <CheckCircle className="w-64 h-64 text-emerald-600" />
            </div>

            {/* Top brand logo and header */}
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div>
                <span className="text-[14px] font-black tracking-tight text-emerald-700 uppercase font-sans flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  RAAST
                </span>
                <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mt-0.5">Instant Digital Payment</span>
              </div>
              <div className="text-right">
                <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wide inline-block ${
                  transaction.status === 'Successful' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEF2F2] text-[#B91C1C]'
                }`}>
                  {transaction.status}
                </span>
              </div>
            </div>

            {/* Success Hero banner */}
            <div className="text-center py-6 border-b border-gray-100 border-dashed">
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2.5">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">Transaction Amount</h3>
              <p className="text-2xl font-black text-gray-900 tracking-tight mt-1">
                Rs. {transaction.amount.toFixed(2)}
              </p>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-1 font-mono">
                TID: {transaction.tid}
              </p>
            </div>

            {/* Core transfer statistics list */}
            <div className="py-4 space-y-3 text-xs border-b border-gray-100">
              {/* Type Row */}
              <div className="flex justify-between items-center">
                <span className="text-gray-400 font-bold">Transfer Type</span>
                <span className="font-extrabold text-gray-800 uppercase tracking-wide text-[11px]">
                  {transaction.type === 'Sent' ? 'Debit (Funds Out)' : 'Credit (Funds In)'}
                </span>
              </div>

              {/* Sender Info */}
              <div className="flex justify-between items-start">
                <span className="text-gray-400 font-bold shrink-0">Remitter (From)</span>
                <div className="text-right">
                  <span className="font-extrabold text-gray-800 block text-[11px]">{transaction.senderName || 'Dilawar Khan'}</span>
                  <span className="text-[9.5px] font-mono text-gray-400 block mt-0.5">{maskAccount(transaction.senderAccount)}</span>
                </div>
              </div>

              {/* Receiver Info */}
              <div className="flex justify-between items-start">
                <span className="text-gray-400 font-bold shrink-0">Beneficiary (To)</span>
                <div className="text-right">
                  <span className="font-extrabold text-gray-800 block text-[11px]">{transaction.receiverName || 'Mubashir Ali'}</span>
                  <span className="text-[9.5px] font-mono text-gray-400 block mt-0.5">{maskAccount(transaction.receiverAccount)}</span>
                </div>
              </div>

              {/* Date / Time */}
              <div className="flex justify-between items-center">
                <span className="text-gray-400 font-bold">Timestamp</span>
                <span className="font-mono text-gray-700 text-[10px]">
                  {transaction.date} | {transaction.time}
                </span>
              </div>

              {/* Channel */}
              <div className="flex justify-between items-center">
                <span className="text-gray-400 font-bold">Payment Method</span>
                <span className="font-extrabold text-gray-700 text-[10.5px]">
                  {transaction.paymentMethod}
                </span>
              </div>

              {/* Remarks */}
              <div className="flex justify-between items-center">
                <span className="text-gray-400 font-bold">Purpose / Remarks</span>
                <span className="font-extrabold text-gray-700">
                  {transaction.remarks}
                </span>
              </div>
            </div>

            {/* Verified seal logo */}
            <div className="pt-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                <span>M-Banking Certified</span>
              </div>
              <div className="text-right">
                <span className="block text-[8px] font-mono font-medium text-gray-400">Secure Token</span>
                <span className="block text-[8px] font-mono font-bold text-gray-500">SBP-9824-OK</span>
              </div>
            </div>
          </div>

        </div>

        {/* Copy raw detail CTA */}
        <div className="p-4 bg-slate-950 rounded-b-[32px] flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Info className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Need raw parameters for database?</span>
          </span>
          <button
            type="button"
            onClick={handleCopyText}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-black text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy Raw'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
