import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  Share2, 
  RotateCcw, 
  FileText, 
  Sparkles, 
  Wifi, 
  Battery, 
  Check, 
  Copy, 
  CheckCircle,
  ExternalLink,
  Shield,
  Smartphone,
  X
} from 'lucide-react';
import { ReceiptData, WalletType } from './types';
import { generateRandomTID, formatJazzCashDate } from './utils';
import ReceiptForm from './components/ReceiptForm';
import ReceiptPreview from './components/ReceiptPreview';
import JazzCashLogo from './components/JazzCashLogo';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Initial state creator
const createNewReceiptState = (): ReceiptData => ({
  receiverName: '',
  receiverMobile: '',
  walletType: 'Other Wallet',
  senderName: '',
  senderMobile: '',
  amount: '',
  tid: generateRandomTID(),
  dateTime: formatJazzCashDate(),
  fee: 'Rs. 0.00'
});

// Helper function to sanitize any oklch color expressions inside cloned documents.
// html2canvas fails with "Attempting to parse an unsupported color function 'oklch'"
// because it parses the CSS and doesn't support oklch colors (which Tailwind CSS v4 uses).
const sanitizeOklchInDocument = (clonedDoc: Document) => {
  try {
    // 1. Convert any link stylesheets to style tags to allow parsing after oklch sanitization
    const linkTags = Array.from(clonedDoc.getElementsByTagName('link'));
    linkTags.forEach((link) => {
      if (link.rel === 'stylesheet' && link.href) {
        try {
          const href = link.href;
          if (href.startsWith(window.location.origin) || href.startsWith('/') || !href.startsWith('http')) {
            // Temporarily disable the stylesheet so html2canvas ignores the unprocessed URL
            link.setAttribute('media', 'only x');
            link.disabled = true;

            // Fetch and sanitize CSS content
            const xhr = new XMLHttpRequest();
            xhr.open('GET', href, false); // Synchronous fetch
            xhr.send();
            if (xhr.status === 200) {
              const cssText = xhr.responseText;
              const sanitizedCss = cssText.replace(/oklch\([^)]+\)/g, '#6b7280');
              const style = clonedDoc.createElement('style');
              style.textContent = sanitizedCss;
              clonedDoc.head.appendChild(style);
            }
          }
        } catch (xhrErr) {
          console.error('Failed to inline stylesheet inside cloned document:', link.href, xhrErr);
        }
      }
    });

    // 2. Sanitize all style tags inside head or body
    const styleTags = Array.from(clonedDoc.getElementsByTagName('style'));
    styleTags.forEach((style) => {
      if (style.textContent && style.textContent.includes('oklch')) {
        style.textContent = style.textContent.replace(/oklch\([^)]+\)/g, '#6b7280');
      }
    });

    // 3. Sanitize inline styles of all elements in the cloned document
    const elements = Array.from(clonedDoc.getElementsByTagName('*'));
    elements.forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style) {
        if (htmlEl.style.cssText && htmlEl.style.cssText.includes('oklch')) {
          htmlEl.style.cssText = htmlEl.style.cssText.replace(/oklch\([^)]+\)/g, '#6b7280');
        }
      }
    });
  } catch (err) {
    console.error('Error sanitizing oklch in cloned document:', err);
  }
};

export default function App() {
  const [receiptData, setReceiptData] = useState<ReceiptData>(createNewReceiptState());
  const [isGenerated, setIsGenerated] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');
  const [systemTime, setSystemTime] = useState<string>('03:47');
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [exportModalImage, setExportModalImage] = useState<string>('');
  const [exportBlobUrl, setExportBlobUrl] = useState<string>('');
  const [exportModalFormat, setExportModalFormat] = useState<'PNG' | 'JPG' | 'PDF'>('PNG');
  const [showSplash, setShowSplash] = useState<boolean>(false);
  const [amountSize, setAmountSize] = useState<number>(34);
  const receiptRef = useRef<HTMLDivElement>(null);
  const splashTimerRef = useRef<any>(null);

  // Unconditional load for splash screen/intro every time the app starts
  useEffect(() => {
    setShowSplash(true);
    splashTimerRef.current = setTimeout(() => {
      setShowSplash(false);
    }, 8000);
    return () => {
      if (splashTimerRef.current) clearTimeout(splashTimerRef.current);
    };
  }, []);

  const handleReplaySplash = () => {
    if (splashTimerRef.current) clearTimeout(splashTimerRef.current);
    setShowSplash(true);
    splashTimerRef.current = setTimeout(() => {
      setShowSplash(false);
    }, 8000);
  };

  // Update mock phone system clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setSystemTime(`${hours}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Revoke previous blob URLs when modal is closed
  useEffect(() => {
    if (!exportModalOpen && exportBlobUrl) {
      URL.revokeObjectURL(exportBlobUrl);
      setExportBlobUrl('');
    }
  }, [exportModalOpen]);

  // Helper to trigger custom non-blocking toasts
  const triggerToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3500);
  };

  // Generate Receipt Trigger
  const handleGenerate = (updatedData: ReceiptData) => {
    // Generate fresh TID and current exact time when clicked
    const generated = {
      ...updatedData,
      tid: generateRandomTID(),
      dateTime: formatJazzCashDate(new Date())
    };
    setReceiptData(generated);
    setIsGenerated(true);
    triggerToast('Receipt generated successfully! View the device preview.', 'success');

    // On mobile, scroll smoothly down to the receipt preview
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        const previewElement = document.getElementById('preview-section');
        if (previewElement) {
          previewElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 300);
    }
  };

  // Reset Trigger
  const handleReset = () => {
    setReceiptData(createNewReceiptState());
    setIsGenerated(false);
    triggerToast('Form has been cleared and reset.', 'info');
  };

  // Capture PNG Action
  const handleDownloadPNG = async () => {
    const element = receiptRef.current;
    if (!element) {
      triggerToast('Receipt element is not ready yet.', 'error');
      return;
    }

    try {
      // Use high DPI scale of 3 for premium sharp quality
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: sanitizeOklchInDocument,
      });
      const dataUrl = canvas.toDataURL('image/png');
      
      // Convert to Blob URL for maximum download compatibility (especially on mobile iOS/Android)
      canvas.toBlob((blob) => {
        if (!blob) {
          triggerToast('Failed to create PNG image blob.', 'error');
          return;
        }
        
        if (exportBlobUrl) {
          URL.revokeObjectURL(exportBlobUrl);
        }
        const blobUrl = URL.createObjectURL(blob);
        setExportBlobUrl(blobUrl);
        setExportModalImage(dataUrl);
        setExportModalFormat('PNG');
        setExportModalOpen(true);

        // Trigger automatic download using the blobUrl
        const link = document.createElement('a');
        link.download = `SycoAI-JazzCash-Receipt-${receiptData.tid}.png`;
        link.href = blobUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        triggerToast('Downloaded crisp PNG receipt successfully!', 'success');
      }, 'image/png');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to generate PNG receipt image.', 'error');
    }
  };

  // Capture JPG Action
  const handleDownloadJPG = async () => {
    const element = receiptRef.current;
    if (!element) {
      triggerToast('Receipt element is not ready yet.', 'error');
      return;
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: sanitizeOklchInDocument,
      });
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95); // High quality JPEG compression
      
      canvas.toBlob((blob) => {
        if (!blob) {
          triggerToast('Failed to create JPG image blob.', 'error');
          return;
        }

        if (exportBlobUrl) {
          URL.revokeObjectURL(exportBlobUrl);
        }
        const blobUrl = URL.createObjectURL(blob);
        setExportBlobUrl(blobUrl);
        setExportModalImage(dataUrl);
        setExportModalFormat('JPG');
        setExportModalOpen(true);

        const link = document.createElement('a');
        link.download = `SycoAI-JazzCash-Receipt-${receiptData.tid}.jpg`;
        link.href = blobUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        triggerToast('Downloaded premium JPG receipt successfully!', 'success');
      }, 'image/jpeg', 0.95);
    } catch (err) {
      console.error(err);
      triggerToast('Failed to generate JPG receipt image.', 'error');
    }
  };

  // Capture PDF Action
  const handleDownloadPDF = async () => {
    const element = receiptRef.current;
    if (!element) {
      triggerToast('Receipt element is not ready yet.', 'error');
      return;
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: sanitizeOklchInDocument,
      });
      const imgData = canvas.toDataURL('image/png');

      // Proportional PDF generation (80mm width, height scaled proportionally)
      const pdfWidth = 80;
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight + 10], // Custom matching size - no empty trailing pages!
      });

      pdf.addImage(imgData, 'PNG', 0, 5, pdfWidth, pdfHeight);
      
      // Convert PDF to Blob URL so mobile devices can download / display it natively
      const pdfBlob = pdf.output('blob');
      if (exportBlobUrl) {
        URL.revokeObjectURL(exportBlobUrl);
      }
      const blobUrl = URL.createObjectURL(pdfBlob);
      setExportBlobUrl(blobUrl);
      setExportModalImage(imgData); // Still show image preview in modal for easy copy
      setExportModalFormat('PDF');
      setExportModalOpen(true);

      const link = document.createElement('a');
      link.download = `SycoAI-JazzCash-Receipt-${receiptData.tid}.pdf`;
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast('Downloaded document PDF receipt successfully!', 'success');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to compile PDF file.', 'error');
    }
  };

  // Share Receipt Info Action
  const handleShare = async () => {
    const element = receiptRef.current;
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
        onclone: sanitizeOklchInDocument,
      });
      const imgData = canvas.toDataURL('image/png');
      
      // Set modal image and format for share backup
      setExportModalImage(imgData);
      setExportModalFormat('PNG');
      setExportModalOpen(true);

      canvas.toBlob(async (blob) => {
        if (!blob) {
          fallbackClipboardShare();
          return;
        }

        const file = new File([blob], `JazzCash-Receipt-${receiptData.tid}.png`, { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: 'JazzCash Transaction Receipt',
              text: `Transaction Receipt of Rs. ${receiptData.amount} generated via Syco AI.`,
            });
            triggerToast('Receipt shared successfully!', 'success');
          } catch (e) {
            fallbackClipboardShare();
          }
        } else {
          fallbackClipboardShare();
        }
      }, 'image/png');
    } catch (err) {
      fallbackClipboardShare();
    }
  };

  const fallbackClipboardShare = () => {
    const summary = `--- JAZZCASH TRANSACTION ---
Status: Successful
TID: ${receiptData.tid}
Date: ${receiptData.dateTime}
Amount: Rs. ${receiptData.amount}.00
To: ${receiptData.receiverName} (${receiptData.receiverMobile})
From: ${receiptData.senderName} (${receiptData.senderMobile})
---------------------------
Generated via Syco AI Receipt Hub`;
    
    try {
      navigator.clipboard.writeText(summary);
      triggerToast('Receipt text copied to clipboard! Share it anywhere.', 'success');
    } catch (err) {
      console.error(err);
      triggerToast('Receipt details copied! Share the receipt image directly.', 'success');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between" id="app-root">
      {/* Dynamic Splash Screen Overlay */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0C0C0E] text-white select-none overflow-hidden"
          >
            {/* Glowing Background Radial Accents */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/15 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-[140px] pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center max-w-md px-6 text-center space-y-8">
              {/* Animated Glowing Logo Emblem */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [0.8, 1.05, 1], opacity: 1 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="relative"
              >
                <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-[#C41230] to-[#E31D3B] opacity-70 blur-md animate-pulse" />
                <div className="relative w-20 h-20 rounded-3xl bg-[#141416] border border-white/10 flex items-center justify-center shadow-2xl">
                  <Sparkles className="w-10 h-10 text-white fill-white/10" />
                </div>
              </motion.div>

              {/* Text Group */}
              <div className="space-y-4">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
                >
                  <h1 className="text-4xl sm:text-5xl font-black tracking-[0.2em] uppercase font-display leading-none text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-gray-400">
                    SYCO AI
                  </h1>
                </motion.div>

                {/* Animated Horizontal Beam */}
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: '80px', opacity: 1 }}
                  transition={{ delay: 0.6, duration: 1 }}
                  className="h-0.5 bg-gradient-to-r from-transparent via-[#C41230] to-transparent mx-auto"
                />

                <motion.p
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.8, ease: 'easeOut' }}
                  className="text-xs sm:text-sm font-extrabold tracking-[0.25em] text-[#C41230] uppercase font-sans leading-relaxed"
                >
                  CREATED BY AHAD OFFICIAL
                </motion.p>
              </div>

              {/* Sophisticated Loading Line Bar */}
              <div className="w-56 h-1 bg-white/5 rounded-full overflow-hidden relative">
                <motion.div 
                  initial={{ left: '-100%' }}
                  animate={{ left: '100%' }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-[#C41230] to-transparent"
                />
              </div>

              {/* Subtext info */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                transition={{ delay: 1.2, duration: 0.8 }}
                className="text-[10px] text-gray-400 tracking-wider font-semibold font-mono"
              >
                Initializing Premium Workspace v2.0
              </motion.div>

              {/* Direct Skip Button */}
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5, duration: 0.6 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSplash(false);
                  if (splashTimerRef.current) clearTimeout(splashTimerRef.current);
                  localStorage.setItem('syco_splash_shown_v2', 'true');
                }}
                className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 text-xs text-gray-300 font-bold rounded-2xl transition-all uppercase tracking-widest mt-4 hover:text-white"
              >
                Skip Intro
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Toast Notification Panel */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-sm w-full px-4"
          >
            <div className={`p-4 rounded-2xl shadow-xl flex items-center gap-3 border ${
              toastType === 'success' 
                ? 'bg-emerald-900 border-emerald-800 text-emerald-100' 
                : toastType === 'info'
                ? 'bg-gray-900 border-gray-800 text-gray-100'
                : 'bg-red-900 border-red-800 text-red-100'
            }`}>
              <div className="p-1 rounded-full bg-white/10">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
              <p className="text-xs font-bold font-sans tracking-wide leading-relaxed">
                {toastMessage}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Professional Header Bar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 px-4 py-3.5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#C41230] to-[#E31D3B] flex items-center justify-center text-white shadow-md shadow-red-100">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-gray-950 font-display">
                Syco AI
              </h1>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                Receipt Studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleReplaySplash}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 active:scale-95 text-amber-800 text-xs font-bold rounded-xl transition-all border border-amber-200 shadow-sm cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
              Replay Intro
            </button>

            <a
              href={typeof window !== 'undefined' ? window.location.href : '/'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 active:scale-95 text-[#C41230] text-xs font-bold rounded-xl transition-all border border-red-100 shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open in New Tab
            </a>

            <div className="hidden sm:flex items-center gap-1.5">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase font-mono">
                Offline Active
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Hand: Receipt Config Form */}
        <section className="col-span-1 lg:col-span-6 xl:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-extrabold text-gray-900 font-display tracking-tight">
                Receipt Configurator
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Enter receiver, sender, and amount values to generate the customized receipt.
              </p>
            </div>

            <ReceiptForm 
              initialData={receiptData} 
              onGenerate={handleGenerate} 
              onReset={handleReset} 
              amountSize={amountSize}
              setAmountSize={setAmountSize}
            />
          </div>
        </section>

        {/* Right Hand: iOS Smartphone Device Preview Frame */}
        <section 
          id="preview-section" 
          className="col-span-1 lg:col-span-6 xl:col-span-7 flex flex-col items-center sticky top-24"
        >
          {/* Main Container Header */}
          <div className="w-full max-w-[380px] mb-4 flex justify-between items-center">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-gray-400" />
              Real Device Mockup
            </h3>
            {isGenerated && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 animate-pulse">
                Generated
              </span>
            )}
          </div>

          {/* Smartphone Shell Frame */}
          <div className="w-full max-w-[400px] bg-gray-950 p-3 rounded-[52px] shadow-2xl border-4 border-gray-900/60 relative overflow-hidden flex flex-col items-center">
            {/* Glossy screen reflect shine layer */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none z-30" />

            {/* Simulated smartphone notches and details */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full z-40 flex items-center justify-center">
              {/* Camera punch */}
              <div className="w-3 h-3 bg-gray-900 rounded-full mr-12" />
              {/* Speaker mesh */}
              <div className="w-10 h-1 bg-gray-800 rounded-full" />
            </div>

            {/* Smart Phone Screen Inner Canvas */}
            <div className="w-full bg-[#f8f9fc] rounded-[44px] overflow-hidden pt-7 pb-6 flex flex-col items-center min-h-[640px] relative">
              {/* iOS Status Bar */}
              <div className="w-full px-8 flex justify-between items-center text-gray-900 text-xs font-bold font-mono select-none mb-2 mt-1">
                <span>{systemTime}</span>
                <div className="flex items-center gap-1.5 text-gray-900">
                  <Wifi className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="text-[9px] font-extrabold tracking-tight">LTE</span>
                  <Battery className="w-4 h-4 stroke-[2.5]" />
                </div>
              </div>

              {/* Live/Generated Receipt Container with custom motion trigger */}
              <div className="w-full flex-1 flex items-center justify-center overflow-y-auto px-1 py-2">
                {isGenerated ? (
                  <motion.div
                     initial={{ opacity: 0, y: 30, scale: 0.98 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                  >
                    <ReceiptPreview data={receiptData} ref={receiptRef} amountSize={amountSize} />
                  </motion.div>
                ) : (
                  <div className="w-full max-w-[340px] bg-white rounded-3xl border border-gray-100 shadow-lg p-8 flex flex-col items-center text-center justify-center min-h-[460px] self-center">
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-[#C41230] mb-4 border-2 border-red-100">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <h4 className="text-base font-extrabold text-gray-900 font-display">
                      Preview Standby
                    </h4>
                    <p className="text-xs text-gray-500 mt-2 max-w-[220px] mx-auto leading-relaxed">
                      Fill out the configurator form and click <strong className="text-[#C41230] font-semibold">Generate Receipt</strong> to load the real JazzCash slip.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Export Action Controls Grid */}
          <div className="w-full max-w-[380px] mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={handleDownloadPNG}
              disabled={!isGenerated}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white active:scale-95 text-gray-800 text-xs font-bold rounded-2xl border border-gray-200 shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5 text-gray-500" />
              Download PNG
            </button>

            <button
              onClick={handleDownloadJPG}
              disabled={!isGenerated}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white active:scale-95 text-gray-800 text-xs font-bold rounded-2xl border border-gray-200 shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5 text-gray-500" />
              Download JPG
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={!isGenerated}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white active:scale-95 text-gray-800 text-xs font-bold rounded-2xl border border-gray-200 shadow-sm transition-all"
            >
              <FileText className="w-3.5 h-3.5 text-red-500" />
              Download PDF
            </button>

            <button
              onClick={handleShare}
              disabled={!isGenerated}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-900 active:scale-95 text-white text-xs font-bold rounded-2xl shadow-sm transition-all"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-400" />
              Share Receipt
            </button>
          </div>
        </section>
      </main>

      {/* Humble Footer Branding */}
      <footer className="bg-white border-t border-gray-100 py-6 px-4 mt-12 text-center select-none">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-gray-400">
          <div className="flex items-center gap-1.5">
            <JazzCashLogo height={18} />
            <span className="text-gray-300">|</span>
            <span className="text-gray-500">Syco AI Hub © 2026</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span className="text-gray-500">Exact 1:1 Vector Fidelity Representation</span>
          </div>
        </div>
      </footer>

      {/* Export Interactive Modal Backdrop */}
      <AnimatePresence>
        {exportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative border border-gray-100 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
                <div className="text-left">
                  <h3 className="font-extrabold text-sm text-gray-900 font-display uppercase tracking-wider">
                    {exportModalFormat === 'PDF' ? 'PDF Export Ready' : `${exportModalFormat} Receipt Ready`}
                  </h3>
                  <p className="text-[10px] text-gray-500 font-semibold mt-0.5">
                    Save directly to your phone or copy
                  </p>
                </div>
                <button
                  onClick={() => setExportModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center space-y-5 text-center">
                {exportModalImage ? (
                  <div className="relative group">
                    <img
                      src={exportModalImage}
                      alt="Rendered Receipt"
                      className="max-h-[340px] w-auto object-contain rounded-2xl shadow-md border border-gray-100"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl pointer-events-none">
                      <span className="text-white text-xs font-bold px-3 py-1.5 bg-black/60 rounded-lg">
                        Tap & Hold to Save
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-48 bg-gray-50 rounded-2xl flex items-center justify-center animate-pulse">
                    <span className="text-xs text-gray-400">Loading render...</span>
                  </div>
                )}

                {/* Friendly Custom Guide Box */}
                <div className="w-full bg-emerald-50 border border-emerald-100 text-emerald-950 p-4 rounded-2xl text-left space-y-2">
                  <h4 className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                    <span>📲</span> Device Saving Guide
                  </h4>
                  <ul className="text-[11px] space-y-1.5 text-emerald-800 list-disc list-inside font-medium leading-relaxed">
                    <li>
                      <strong className="font-bold text-emerald-950">Mobile / Android / iOS:</strong> Tap & hold (long-press) on the receipt image above, then select <strong className="font-extrabold text-emerald-950">"Save Image"</strong> or <strong className="font-extrabold text-[#C41230]">"Share Image"</strong>.
                    </li>
                    <li>
                      <strong className="font-bold text-emerald-950">PC / Desktop:</strong> Right-click the image and select <strong className="font-extrabold text-emerald-950">"Save Image As..."</strong>.
                    </li>
                    <li>
                      <strong className="font-bold text-emerald-950">Direct Copy:</strong> Click <strong className="font-bold text-emerald-950">Copy Image</strong> below to copy, then paste directly in WhatsApp!
                    </li>
                  </ul>
                </div>
              </div>

              {/* Modal Footer actions */}
              <div className="p-5 border-t border-gray-100 bg-gray-50 flex gap-3 shrink-0">
                <button
                  onClick={async () => {
                    try {
                      const response = await fetch(exportModalImage);
                      const blob = await response.blob();
                      await navigator.clipboard.write([
                        new ClipboardItem({ 'image/png': blob })
                      ]);
                      triggerToast('Receipt image copied to clipboard! Paste in WhatsApp.', 'success');
                    } catch (err) {
                      fallbackClipboardShare();
                    }
                  }}
                  className="flex-1 py-3 px-4 bg-gray-900 hover:bg-black active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Image
                </button>

                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.download = `SycoAI-JazzCash-Receipt-${receiptData.tid}.${exportModalFormat === 'PDF' ? 'pdf' : exportModalFormat.toLowerCase()}`;
                    link.href = exportBlobUrl || exportModalImage;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="flex-1 py-3 px-4 bg-white hover:bg-gray-100 active:scale-95 text-gray-800 border border-gray-200 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-red-500" />
                  Force Download
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
