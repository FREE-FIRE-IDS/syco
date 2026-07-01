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
  X,
  Settings,
  Sliders
} from 'lucide-react';
import { ReceiptData, WalletType, Transaction } from './types';
import { generateRandomTID, formatJazzCashDate, replaceOklchInString } from './utils';
import ReceiptForm from './components/ReceiptForm';
import ReceiptPreview from './components/ReceiptPreview';
import TransactionHistoryForm from './components/TransactionHistoryForm';
import TransactionHistoryPreview from './components/TransactionHistoryPreview';
import ReceiptDetailsModal from './components/ReceiptDetailsModal';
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

// Helper function to wrap style declarations and clean oklch/oklab values on-the-fly.
// This is extremely safe and avoids any ES6 Proxy invariant TypeErrors on native objects by referencing the target.
const wrapStyleToSanitizeColors = (style: CSSStyleDeclaration): any => {
  if (!style) return style;

  return new Proxy(style, {
    get(target, prop) {
      const val = target[prop as any] as any;
      if (typeof val === 'string' && (val.includes('oklch') || val.includes('oklab'))) {
        return replaceOklchInString(val);
      }
      if (typeof val === 'function') {
        if (prop === 'getPropertyValue') {
          return function(propertyName: string) {
            const rawVal = target.getPropertyValue(propertyName);
            if (typeof rawVal === 'string' && (rawVal.includes('oklch') || rawVal.includes('oklab'))) {
              return replaceOklchInString(rawVal);
            }
            return rawVal;
          };
        }
        return val.bind(target);
      }
      return val;
    }
  });
};

// Helper function to sanitize any oklch color expressions inside cloned documents.
// html2canvas fails with "Attempting to parse an unsupported color function 'oklch'"
// because it parses the CSS and doesn't support oklch/oklab colors (which Tailwind CSS v4 uses).
// We replace them with their precise sRGB converted values so that standard colors are preserved perfectly.
const sanitizeOklchInDocument = (clonedDoc: Document) => {
  try {
    // Inject system-ui font-family style to prevent Times New Roman fallbacks from overlapping text blocks
    const styleOverride = clonedDoc.createElement('style');
    styleOverride.textContent = `
      * {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
      }
    `;
    clonedDoc.head.appendChild(styleOverride);

    // 1. Inject our sanitized getComputedStyle directly into the cloned document's window (defaultView)
    if (clonedDoc.defaultView) {
      const originalGetComputedStyle = clonedDoc.defaultView.getComputedStyle;
      clonedDoc.defaultView.getComputedStyle = function(el, pseudoElt) {
        const style = originalGetComputedStyle.call(this, el, pseudoElt);
        return wrapStyleToSanitizeColors(style);
      };
    }

    // 2. Sanitize all style tags inside head or body
    const styleTags = Array.from(clonedDoc.getElementsByTagName('style'));
    styleTags.forEach((style) => {
      if (style.textContent && (style.textContent.toLowerCase().includes('oklch') || style.textContent.toLowerCase().includes('oklab'))) {
        style.textContent = replaceOklchInString(style.textContent);
      }
    });

    // 3. Sanitize inline styles of all elements in the cloned document
    const elements = Array.from(clonedDoc.getElementsByTagName('*'));
    elements.forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style) {
        if (htmlEl.style.cssText && (htmlEl.style.cssText.toLowerCase().includes('oklch') || htmlEl.style.cssText.toLowerCase().includes('oklab'))) {
          htmlEl.style.cssText = replaceOklchInString(htmlEl.style.cssText);
        }
      }
    });

    // 4. If we are capturing Raast History, expand the scroll wrapper and parent containers
    const raastWrapper = clonedDoc.querySelector('[data-capture="raast-history-wrapper"]');
    if (raastWrapper) {
      const wrapperEl = raastWrapper as HTMLElement;
      wrapperEl.style.height = 'auto';
      wrapperEl.style.maxHeight = 'none';
      wrapperEl.style.overflow = 'visible';

      const innerContainer = clonedDoc.querySelector('[data-capture="raast-inner-container"]');
      if (innerContainer) {
        const innerEl = innerContainer as HTMLElement;
        innerEl.style.height = 'auto';
        innerEl.style.maxHeight = 'none';
        innerEl.style.overflow = 'visible';
      }

      const scrollList = clonedDoc.querySelector('[data-capture="raast-scroll-list"]');
      if (scrollList) {
        const scrollEl = scrollList as HTMLElement;
        scrollEl.style.height = 'auto';
        scrollEl.style.maxHeight = 'none';
        scrollEl.style.overflow = 'visible';
        scrollEl.classList.remove('overflow-y-auto');
      }
    }
  } catch (err) {
    console.error('Error sanitizing oklch in cloned document:', err);
  }
};

/**
 * A wrapper around html2canvas that temporarily overrides window.getComputedStyle to automatically 
 * intercept and convert oklch/oklab styles on the fly, preventing runtime parsing crashes.
 * It also temporarily expands scrollable areas to ensure full captures.
 */
const html2canvasSanitized = async (element: HTMLElement, options: any) => {
  const originalGetComputedStyle = window.getComputedStyle;

  window.getComputedStyle = function(el, pseudoElt) {
    const style = originalGetComputedStyle.call(this, el, pseudoElt);
    return wrapStyleToSanitizeColors(style);
  };

  // Temporarily expand element if it's the scrollable RaastHistory view
  const originalHeight = element.style.height;
  const originalMaxHeight = element.style.maxHeight;
  const originalOverflow = element.style.overflow;

  let originalScrollHeight = '';
  let originalScrollMaxHeight = '';
  let originalScrollOverflow = '';
  let scrollList: HTMLElement | null = null;

  const isRaastHistory = element.getAttribute('data-capture') === 'raast-history-wrapper' || 
                        element.querySelector('[data-capture="raast-scroll-list"]') !== null;

  if (isRaastHistory) {
    scrollList = element.querySelector('[data-capture="raast-scroll-list"]') as HTMLElement;
    if (scrollList) {
      originalScrollHeight = scrollList.style.height;
      originalScrollMaxHeight = scrollList.style.maxHeight;
      originalScrollOverflow = scrollList.style.overflow;

      scrollList.style.height = 'auto';
      scrollList.style.maxHeight = 'none';
      scrollList.style.overflow = 'visible';
    }
    element.style.height = 'auto';
    element.style.maxHeight = 'none';
    element.style.overflow = 'visible';
  }

  try {
    const canvas = await html2canvas(element, options);
    return canvas;
  } finally {
    window.getComputedStyle = originalGetComputedStyle;

    // Restore original styles
    if (isRaastHistory) {
      if (scrollList) {
        scrollList.style.height = originalScrollHeight;
        scrollList.style.maxHeight = originalScrollMaxHeight;
        scrollList.style.overflow = originalScrollOverflow;
      }
      element.style.height = originalHeight;
      element.style.maxHeight = originalMaxHeight;
      element.style.overflow = originalOverflow;
    }
  }
};

export default function App() {
  const [activeMode, setActiveMode] = useState<'JazzCash' | 'RaastHistory'>('JazzCash');
  const [receiptData, setReceiptData] = useState<ReceiptData>(createNewReceiptState());
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'tx-1',
      senderName: 'Dilawar Khan',
      receiverName: 'Mubashir Ali',
      senderAccount: 'PK12HBLB0000001122334455',
      receiverAccount: 'PK50MEZN0000005566778899',
      amount: 1.86,
      date: '03 August, 2025',
      time: '02:35 PM',
      tid: '987254321098',
      paymentMethod: 'RAAST - PK*********************5785',
      type: 'Sent',
      status: 'Successful',
      remarks: 'Money Transfer'
    },
    {
      id: 'tx-2',
      senderName: 'Mubashir Ali',
      receiverName: 'Dilawar Khan',
      senderAccount: 'PK50MEZN0000005566778899',
      receiverAccount: 'PK12HBLB0000001122334455',
      amount: 1.00,
      date: '03 August, 2025',
      time: '02:35 PM',
      tid: '987254321099',
      paymentMethod: 'Transfer(B2C)',
      type: 'Received',
      status: 'Successful',
      remarks: 'Money Transfer'
    },
    {
      id: 'tx-3',
      senderName: 'Dilawar Khan',
      receiverName: 'Mubashir Ali',
      senderAccount: 'PK12HBLB0000001122334455',
      receiverAccount: 'PK50MEZN0000005566778899',
      amount: 65.00,
      date: '03 August, 2025',
      time: '02:35 PM',
      tid: '987254321100',
      paymentMethod: 'RAAST - PK*********************5785',
      type: 'Sent',
      status: 'Successful',
      remarks: 'Money Transfer'
    },
    {
      id: 'tx-4',
      senderName: 'Mubashir Ali',
      receiverName: 'Dilawar Khan',
      senderAccount: 'PK50MEZN0000005566778899',
      receiverAccount: 'PK12HBLB0000001122334455',
      amount: 1.00,
      date: '19 July, 2025',
      time: '09:11 AM',
      tid: '987254321101',
      paymentMethod: 'Transfer(B2C)',
      type: 'Received',
      status: 'Successful',
      remarks: 'Money Transfer'
    }
  ]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isGenerated, setIsGenerated] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');
  const [systemTime, setSystemTime] = useState<string>('03:47');
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [exportModalImage, setExportModalImage] = useState<string>('');
  const [exportBlobUrl, setExportBlobUrl] = useState<string>('');
  const [exportModalFormat, setExportModalFormat] = useState<'PNG' | 'JPG' | 'PDF'>('PNG');
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [amountSize, setAmountSize] = useState<number>(34);
  const receiptRef = useRef<HTMLDivElement>(null);
  const raastHistoryRef = useRef<HTMLDivElement>(null);
  const splashTimerRef = useRef<any>(null);

  // License Protection States
  const [isLicenseUnlocked, setIsLicenseUnlocked] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('syco_license_unlocked') === 'true';
    }
    return false;
  });
  const [licenseInput, setLicenseInput] = useState<string>('');
  const [licenseError, setLicenseError] = useState<string>('');

  // 5-second Splash Screen Percentage Tracking
  const [splashPercent, setSplashPercent] = useState<number>(0);

  // Unconditional load for splash screen/intro every time the app starts (Exactly 5 seconds)
  useEffect(() => {
    setShowSplash(true);
    setSplashPercent(0);

    const intervalTime = 50;
    const increment = 100 / (5000 / intervalTime);
    const progressInterval = setInterval(() => {
      setSplashPercent((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return Math.min(100, Math.round(prev + increment));
      });
    }, intervalTime);

    splashTimerRef.current = setTimeout(() => {
      setShowSplash(false);
    }, 5000);

    return () => {
      if (splashTimerRef.current) clearTimeout(splashTimerRef.current);
      clearInterval(progressInterval);
    };
  }, []);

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



  // Transaction CRUD handlers for RaastHistory mode
  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);
    triggerToast('Transaction added to history successfully!', 'success');
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === updatedTx.id ? updatedTx : tx))
    );
    triggerToast('Transaction details updated!', 'success');
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    triggerToast('Transaction removed from history!', 'info');
  };

  const handleDuplicateTransaction = (tx: Transaction) => {
    const duplicate: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      tid: generateRandomTID()
    };
    setTransactions((prev) => [duplicate, ...prev]);
    triggerToast('Transaction duplicated successfully!', 'success');
  };

  // Reset Trigger
  const handleReset = () => {
    if (activeMode === 'JazzCash') {
      setReceiptData(createNewReceiptState());
      setIsGenerated(false);
      triggerToast('Form has been cleared and reset.', 'info');
    } else {
      setTransactions([]);
      triggerToast('All transactions cleared from history!', 'info');
    }
  };

  // Capture PNG Action
  const handleDownloadPNG = async () => {
    const element = activeMode === 'JazzCash' ? receiptRef.current : (activeMode === 'RaastHistory' ? raastHistoryRef.current : null);
    if (!element) {
      triggerToast('Receipt element is not ready yet.', 'error');
      return;
    }

    try {
      // Use high DPI scale of 3 for premium sharp quality
      const canvas = await html2canvasSanitized(element, {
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
        const filename = activeMode === 'JazzCash'
          ? `SycoAI-JazzCash-Receipt-${receiptData.tid || 'new'}.png`
          : `SycoAI-Raast-History.png`;
        link.download = filename;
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
    const element = activeMode === 'JazzCash' ? receiptRef.current : (activeMode === 'RaastHistory' ? raastHistoryRef.current : null);
    if (!element) {
      triggerToast('Receipt element is not ready yet.', 'error');
      return;
    }

    try {
      const canvas = await html2canvasSanitized(element, {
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
        const filename = activeMode === 'JazzCash'
          ? `SycoAI-JazzCash-Receipt-${receiptData.tid || 'new'}.jpg`
          : `SycoAI-Raast-History.jpg`;
        link.download = filename;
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
    const element = activeMode === 'JazzCash' ? receiptRef.current : (activeMode === 'RaastHistory' ? raastHistoryRef.current : null);
    if (!element) {
      triggerToast('Receipt element is not ready yet.', 'error');
      return;
    }

    try {
      const canvas = await html2canvasSanitized(element, {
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
      const filename = activeMode === 'JazzCash'
        ? `SycoAI-JazzCash-Receipt-${receiptData.tid || 'new'}.pdf`
        : `SycoAI-Raast-History.pdf`;
      link.download = filename;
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
    const element = activeMode === 'JazzCash' ? receiptRef.current : (activeMode === 'RaastHistory' ? raastHistoryRef.current : null);
    if (!element) return;

    try {
      const canvas = await html2canvasSanitized(element, {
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

        const shareFilename = activeMode === 'JazzCash'
          ? `JazzCash-Receipt-${receiptData.tid || 'new'}.png`
          : `Raast-History.png`;
        const file = new File([blob], shareFilename, { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: activeMode === 'JazzCash' ? 'JazzCash Transaction Receipt' : 'Raast History Statement',
              text: activeMode === 'JazzCash'
                ? `Transaction Receipt of Rs. ${receiptData.amount} generated via Syco AI.`
                : `Raast History generated via Syco AI.`,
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
    const summary = activeMode === 'JazzCash'
      ? `--- JAZZCASH TRANSACTION ---
Status: Successful
TID: ${receiptData.tid}
Date: ${receiptData.dateTime}
Amount: Rs. ${receiptData.amount}.00
To: ${receiptData.receiverName} (${receiptData.receiverMobile})
From: ${receiptData.senderName} (${receiptData.senderMobile})
---------------------------
Generated via Syco AI Receipt Hub`
      : `--- RAAST TRANSACTION HISTORY ---
Exported via Syco AI Receipt Hub`;
    
    try {
      navigator.clipboard.writeText(summary);
      triggerToast('Receipt text copied to clipboard! Share it anywhere.', 'success');
    } catch (err) {
      console.error(err);
      triggerToast('Receipt details copied! Share the receipt image directly.', 'success');
    }
  };

  if (!showSplash && !isLicenseUnlocked) {
    return (
      <div className="min-h-screen bg-[#060608] text-white flex flex-col justify-center items-center p-6 select-none relative overflow-hidden">
        {/* Futuristic Grid & Glows */}
        <div className="absolute inset-0 bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#C41230]/5 rounded-full blur-[140px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative max-w-md w-full p-8 bg-[#101012]/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.8)] text-center space-y-8 z-10"
        >
          {/* Pulsing Security Emblem */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-red-600/10 border border-[#C41230]/30 flex items-center justify-center text-[#C41230] relative">
            <Shield className="w-8 h-8 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#C41230]"></span>
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-black uppercase tracking-[0.2em] font-sans text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-gray-400">
              SECURITY GATEWAY
            </h2>
            <p className="text-xs text-gray-400 font-bold font-sans">
              ENTER PREMIUM LICENSE KEY TO ACTIVATE THE DEVICE
            </p>
          </div>

          <div className="space-y-5">
            <div className="relative">
              <input
                type="text"
                maxLength={14}
                value={licenseInput}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, '');
                  setLicenseInput(clean);
                  setLicenseError('');
                }}
                placeholder="00000000000000"
                className="w-full text-center px-4 py-4.5 bg-[#060608]/90 border border-white/10 rounded-2xl text-xl font-mono tracking-[0.3em] font-black text-white placeholder-gray-800 focus:outline-none focus:ring-2 focus:ring-[#C41230]/50 focus:border-[#C41230]/80 transition-all uppercase"
                id="license-key-input"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] text-gray-500 font-extrabold tracking-widest font-mono">
                {licenseInput.length}/14
              </div>
            </div>

            {licenseError && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[11px] font-black text-[#C41230] tracking-wider"
              >
                {licenseError}
              </motion.p>
            )}

            <button
              onClick={() => {
                if (licenseInput === '16897463890072') {
                  localStorage.setItem('syco_license_unlocked', 'true');
                  setIsLicenseUnlocked(true);
                  triggerToast('Premium License Key Verified! System Activated.', 'success');
                } else {
                  setLicenseError('❌ ACCESS DENIED: INVALID ACTIVATION KEY');
                  const inputEl = document.getElementById('license-key-input');
                  if (inputEl) {
                    inputEl.classList.add('animate-bounce');
                    setTimeout(() => inputEl.classList.remove('animate-bounce'), 500);
                  }
                }
              }}
              className="w-full py-4 bg-gradient-to-r from-[#C41230] to-[#E31D3B] hover:from-[#E31D3B] hover:to-[#C41230] text-xs font-extrabold text-white tracking-[0.25em] rounded-2xl shadow-lg shadow-red-950/40 hover:shadow-red-950/60 transition-all duration-300 uppercase active:scale-[0.98]"
            >
              ACTIVATE NOW
            </button>
          </div>

          <div className="pt-5 border-t border-white/5 flex flex-col items-center justify-between text-[9px] text-gray-500 font-extrabold tracking-[0.2em] uppercase font-mono space-y-1.5">
            <span>DEVICE PROTOCOL: LOCKED</span>
            <span className="text-[#C41230] tracking-widest animate-pulse">PROTECTED BY AHAD OFFICIAL</span>
          </div>
        </motion.div>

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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between" id="app-root">
      {/* Dynamic Splash Screen Overlay */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060608] text-white select-none overflow-hidden"
          >
            {/* Cyber Matrix Tech Grid Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#c4123005_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

            {/* Futuristic Nebula Background Glows */}
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#C41230]/10 rounded-full blur-[140px] pointer-events-none animate-pulse duration-[8000ms]" />
            <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[160px] pointer-events-none animate-pulse duration-[10000ms]" />

            {/* Main Interactive Stage with perspective */}
            <div className="relative z-10 flex flex-col items-center max-w-lg px-6 text-center space-y-10 w-full" style={{ perspective: '1200px' }}>
              
              {/* Massive 3D Rotating Cyber Crystal/Hologram */}
              <motion.div
                initial={{ rotateX: 45, rotateY: 15, scale: 0.8, opacity: 0 }}
                animate={{ rotateX: [25, 45, 25], rotateY: [15, 360, 15], scale: 1, opacity: 1 }}
                transition={{ 
                  rotateY: { duration: 10, repeat: Infinity, ease: "linear" },
                  rotateX: { duration: 5, repeat: Infinity, ease: "easeInOut" },
                  default: { duration: 1, ease: 'easeOut' }
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-36 h-36 flex items-center justify-center"
              >
                {/* 3D Wireframe Rings */}
                <div className="absolute inset-0 border border-dashed border-[#C41230]/40 rounded-full animate-spin duration-[15000ms]" style={{ transform: 'translateZ(-20px) rotateX(70deg)' }} />
                <div className="absolute inset-0 border border-[#FFB800]/30 rounded-full animate-spin duration-[12000ms] reverse" style={{ transform: 'translateZ(20px) rotateY(70deg)' }} />
                
                {/* Center Core Floating Prism */}
                <div 
                  className="relative w-16 h-16 bg-gradient-to-tr from-[#C41230] to-[#E31D3B] rounded-2xl flex items-center justify-center shadow-[0_0_50px_rgba(196,18,48,0.6)] border border-white/20"
                  style={{ transform: 'translateZ(40px)' }}
                >
                  <Sparkles className="w-8 h-8 text-white fill-white/10 animate-pulse" />
                </div>

                {/* Cyber tech corner bracket overlays */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#C41230]" />
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#C41230]" />
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#C41230]" />
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#C41230]" />
              </motion.div>

              {/* Glowing Holographic Text Panel */}
              <div className="space-y-4">
                <motion.div
                  initial={{ z: -100, opacity: 0 }}
                  animate={{ z: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                  className="space-y-2"
                >
                  <h1 className="text-5xl sm:text-6xl font-black tracking-[0.25em] uppercase font-sans leading-none text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-gray-400 filter drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                    SYCO AI
                  </h1>
                </motion.div>

                <div className="h-[2px] w-32 bg-gradient-to-r from-transparent via-[#C41230] to-transparent mx-auto" />

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="text-xs sm:text-sm font-extrabold tracking-[0.3em] text-[#C41230] uppercase font-sans"
                >
                  CREATED BY AHAD OFFICIAL
                </motion.p>
              </div>

              {/* Progress Terminal Frame */}
              <div className="w-64 space-y-2.5">
                {/* 5-second progress bar */}
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden relative border border-white/10">
                  <motion.div 
                    className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-[#C41230] to-[#FFB800] shadow-[0_0_10px_#C41230]"
                    style={{ width: `${splashPercent}%` }}
                  />
                </div>

                {/* Matrix Status line */}
                <div className="flex items-center justify-between font-mono text-[10px] text-gray-500 font-bold tracking-widest">
                  <span className="animate-pulse">LOADING COGNITIVE CORE...</span>
                  <span className="text-[#C41230] font-black">{splashPercent}%</span>
                </div>
              </div>

              {/* Futuristic skipping protocol button */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                whileHover={{ opacity: 1, scale: 1.05 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSplash(false);
                  if (splashTimerRef.current) clearTimeout(splashTimerRef.current);
                }}
                className="px-5 py-2 border border-white/10 bg-white/5 text-[9px] text-gray-400 font-black rounded-xl hover:text-white transition-all tracking-[0.25em] uppercase"
              >
                SKIP PROTOCOL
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
            <div className="flex items-center gap-1.5">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase font-mono">
                System Active
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Hand: Receipt Config Form / Transaction History Builder */}
        <section className="col-span-1 lg:col-span-6 xl:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-[17px] sm:text-lg font-extrabold text-gray-900 font-display tracking-tight">
                  {activeMode === 'JazzCash' 
                    ? 'JazzCash Configurator' 
                    : 'Transaction History Form'}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  {activeMode === 'JazzCash' 
                    ? 'Enter receiver, sender, and amount values to generate the customized receipt.' 
                    : 'Manage transactions, add, edit, or delete items. Totals and preview update in real-time.'}
                </p>
              </div>
            </div>

            {/* Premium Tab Selector Swappers */}
            <div className="flex bg-gray-100 p-1 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setActiveMode('JazzCash');
                  triggerToast('Switched to JazzCash Receipt Maker!', 'info');
                }}
                className={`flex-1 py-2 text-center text-[10.5px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeMode === 'JazzCash' ? 'bg-white text-emerald-700 shadow-xs' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                JazzCash
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMode('RaastHistory');
                  triggerToast('Switched to Raast History List Builder!', 'info');
                }}
                className={`flex-1 py-2 text-center text-[10.5px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeMode === 'RaastHistory' ? 'bg-white text-emerald-700 shadow-xs' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Raast History
              </button>
            </div>

            {activeMode === 'JazzCash' ? (
              <ReceiptForm 
                initialData={receiptData} 
                onGenerate={handleGenerate} 
                onReset={handleReset} 
                amountSize={amountSize}
                setAmountSize={setAmountSize}
              />
            ) : (
              <TransactionHistoryForm
                transactions={transactions}
                onAddTransaction={handleAddTransaction}
                onUpdateTransaction={handleUpdateTransaction}
                onDeleteTransaction={handleDeleteTransaction}
                onDuplicateTransaction={handleDuplicateTransaction}
                onSetTransactions={setTransactions}
                triggerToast={triggerToast}
              />
            )}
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
            {(isGenerated || activeMode === 'RaastHistory') && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 animate-pulse">
                Live & Connected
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
                {activeMode === 'RaastHistory' ? (
                  <div ref={raastHistoryRef} data-capture="raast-history-wrapper" className="w-full h-full flex justify-center bg-white rounded-[32px] overflow-hidden">
                    <TransactionHistoryPreview 
                      transactions={transactions} 
                      onSelectReceipt={setSelectedTransaction} 
                      triggerToast={triggerToast}
                    />
                  </div>
                ) : isGenerated ? (
                  <motion.div
                     key="JazzCash"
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
                      Fill out the configurator form and click Generate Receipt to load the real JazzCash slip.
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
              disabled={activeMode === 'JazzCash' ? !isGenerated : false}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white active:scale-95 text-gray-800 text-xs font-bold rounded-2xl border border-gray-200 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-gray-500" />
              Download PNG
            </button>

            <button
              onClick={handleDownloadJPG}
              disabled={activeMode === 'JazzCash' ? !isGenerated : false}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white active:scale-95 text-gray-800 text-xs font-bold rounded-2xl border border-gray-200 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-gray-500" />
              Download JPG
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={activeMode === 'JazzCash' ? !isGenerated : false}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white active:scale-95 text-gray-800 text-xs font-bold rounded-2xl border border-gray-200 shadow-sm transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-red-500" />
              Download PDF
            </button>

            <button
              onClick={handleShare}
              disabled={activeMode === 'JazzCash' ? !isGenerated : false}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-900 active:scale-95 text-white text-xs font-bold rounded-2xl shadow-sm transition-all cursor-pointer"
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

      {/* Modern Receipt Details and Export Modal */}
      <ReceiptDetailsModal 
        transaction={selectedTransaction} 
        onClose={() => setSelectedTransaction(null)} 
        triggerToast={triggerToast} 
      />
    </div>
  );
}
