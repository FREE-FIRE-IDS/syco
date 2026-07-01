import React, { useState } from 'react';
import { User, Phone, Wallet, Coins, RefreshCw, Send, CheckCircle2, Settings, Minus, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { ReceiptData, WalletType } from '../types';

interface ReceiptFormProps {
  initialData: ReceiptData;
  onGenerate: (data: ReceiptData) => void;
  onReset: () => void;
  amountSize: number;
  setAmountSize: (size: number) => void;
}

export default function ReceiptForm({ initialData, onGenerate, onReset, amountSize, setAmountSize }: ReceiptFormProps) {
  const [formData, setFormData] = useState<ReceiptData>(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof ReceiptData, string>>>({});
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(true);

  // Synchronize state if parent resets it
  React.useEffect(() => {
    setFormData(initialData);
    setErrors({});
  }, [initialData]);

  const handleFormReset = () => {
    const emptyState: ReceiptData = {
      receiverName: '',
      receiverMobile: '',
      walletType: 'Other Wallet',
      senderName: '',
      senderMobile: '',
      amount: '',
      tid: '',
      dateTime: '',
      fee: 'Rs. 0.00'
    };
    setFormData(emptyState);
    setErrors({});
    onReset();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };
      // Auto-update notification message if turned on
      if (updated.showNotification && (name === 'amount' || name === 'senderName')) {
        updated.notificationMessage = `Payment of Rs. ${updated.amount || '0.00'} received from ${updated.senderName || 'Sender'}. However, we detected a minor processing error in your account. Our support team is fixing it, and your funds will be credited safely.`;
      }
      return updated;
    });
    // Clear error for this field
    if (errors[name as keyof ReceiptData]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ReceiptData, string>> = {};

    if (!formData.receiverName.trim()) {
      newErrors.receiverName = 'Receiver name is required';
    }
    
    // Pakistani mobile number length or general mobile validation
    if (!formData.receiverMobile.trim()) {
      newErrors.receiverMobile = 'Receiver mobile number is required';
    } else if (!/^\+?[0-9]{10,14}$/.test(formData.receiverMobile.replace(/[-\s]/g, ''))) {
      newErrors.receiverMobile = 'Please enter a valid mobile number (10-14 digits)';
    }

    if (!formData.senderName.trim()) {
      newErrors.senderName = 'Sender name is required';
    }

    if (!formData.senderMobile.trim()) {
      newErrors.senderMobile = 'Sender mobile number is required';
    } else if (!/^\+?[0-9]{10,14}$/.test(formData.senderMobile.replace(/[-\s]/g, ''))) {
      newErrors.senderMobile = 'Please enter a valid mobile number (10-14 digits)';
    }

    const amt = parseFloat(formData.amount);
    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(amt) || amt <= 0) {
      newErrors.amount = 'Amount must be a positive number greater than 0';
    }

    if (!formData.fee.trim()) {
      newErrors.fee = 'Transaction Fee is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onGenerate(formData);
    }
  };

  const loadSampleData = () => {
    const samples = [
      {
        receiverName: 'Junaid Ahmed',
        receiverMobile: '033273731197',
        walletType: 'Other Wallet' as WalletType,
        senderName: 'KAMRAN NAZEER',
        senderMobile: '03327373104',
        amount: '300',
      },
      {
        receiverName: 'ZAINAB BIBI',
        receiverMobile: '03457194883',
        walletType: 'JazzCash' as WalletType,
        senderName: 'ASIF MEHMOOD',
        senderMobile: '03123456789',
        amount: '15000',
      },
      {
        receiverName: 'MUHAMMAD SOHAIL',
        receiverMobile: '03009876543',
        walletType: 'Other Wallet' as WalletType,
        senderName: 'KHALID JAVED',
        senderMobile: '03215551234',
        amount: '1250',
      }
    ];

    const randomSample = samples[Math.floor(Math.random() * samples.length)];
    const updated = {
      ...formData,
      ...randomSample,
    };
    setFormData(updated);
    setErrors({});
    onGenerate(updated); // Instantly generate with sample data
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Receiver Information Group */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <div className="p-1.5 bg-red-50 text-[#C41230] rounded-lg">
            <Send className="w-4 h-4" />
          </div>
          <h3 className="font-extrabold text-sm text-gray-900 font-display tracking-tight">
            Receiver Information
          </h3>
        </div>

        {/* Receiver Name */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
            Receiver Name <span className="text-[#C41230]">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <User className="w-4 h-4" />
            </span>
            <input
              type="text"
              name="receiverName"
              value={formData.receiverName}
              onChange={handleChange}
              placeholder="Enter Receiver Name"
              autoComplete="off"
              className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 border ${
                errors.receiverName ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:ring-red-50'
              } rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:border-[#C41230] transition-all`}
            />
          </div>
          {errors.receiverName && (
            <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1">
              <span>●</span> {errors.receiverName}
            </p>
          )}
        </div>

        {/* Receiver Mobile Number */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
            Receiver Mobile Number <span className="text-[#C41230]">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <Phone className="w-4 h-4" />
            </span>
            <input
              type="tel"
              name="receiverMobile"
              value={formData.receiverMobile}
              onChange={handleChange}
              placeholder="Enter Receiver Mobile Number"
              autoComplete="off"
              className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 border ${
                errors.receiverMobile ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:ring-red-50'
              } rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:border-[#C41230] transition-all`}
            />
          </div>
          <p className="text-[10px] text-gray-400 font-medium mt-1">
            Note: This number will be automatically masked in the final receipt (e.g., *******1197).
          </p>
          {errors.receiverMobile && (
            <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1">
              <span>●</span> {errors.receiverMobile}
            </p>
          )}
        </div>



        {/* Wallet Type */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
            Wallet Type <span className="text-[#C41230]">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <Wallet className="w-4 h-4" />
            </span>
            <select
              name="walletType"
              value={formData.walletType}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-4 focus:ring-red-50 focus:border-[#C41230] appearance-none transition-all"
            >
              <option value="Other Wallet">Other Wallet</option>
              <option value="JazzCash">JazzCash</option>
            </select>
            <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
              ▼
            </span>
          </div>
        </div>
      </div>

      {/* Sender Information Group */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <div className="p-1.5 bg-amber-50 text-[#FFB800] rounded-lg">
            <User className="w-4 h-4" />
          </div>
          <h3 className="font-extrabold text-sm text-gray-900 font-display tracking-tight">
            Sender Information
          </h3>
        </div>

        {/* Sender Name */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
            Sender Name <span className="text-[#C41230]">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <User className="w-4 h-4" />
            </span>
            <input
              type="text"
              name="senderName"
              value={formData.senderName}
              onChange={handleChange}
              placeholder="Enter Sender Name"
              autoComplete="off"
              className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 border ${
                errors.senderName ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:ring-red-50'
              } rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:border-[#C41230] transition-all`}
            />
          </div>
          {errors.senderName && (
            <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1">
              <span>●</span> {errors.senderName}
            </p>
          )}
        </div>

        {/* Sender Mobile Number */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
            Sender Mobile Number <span className="text-[#C41230]">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <Phone className="w-4 h-4" />
            </span>
            <input
              type="tel"
              name="senderMobile"
              value={formData.senderMobile}
              onChange={handleChange}
              placeholder="Enter Sender Mobile Number"
              autoComplete="off"
              className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 border ${
                errors.senderMobile ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:ring-red-50'
              } rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:border-[#C41230] transition-all`}
            />
          </div>
          <p className="text-[10px] text-gray-400 font-medium mt-1">
            Note: The sender's number will remain fully visible in the receipt as per standard layout.
          </p>
          {errors.senderMobile && (
            <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1">
              <span>●</span> {errors.senderMobile}
            </p>
          )}
        </div>
      </div>

      {/* Transaction Details Group */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <Coins className="w-4 h-4" />
          </div>
          <h3 className="font-extrabold text-sm text-gray-900 font-display tracking-tight">
            Transaction Details
          </h3>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
            Amount (PKR) <span className="text-[#C41230]">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-800 font-bold text-sm">
              Rs.
            </span>
            <input
              type="number"
              name="amount"
              min="1"
              step="any"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter Amount"
              autoComplete="off"
              className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 border ${
                errors.amount ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:ring-red-50'
              } rounded-xl text-sm font-bold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:border-[#C41230] transition-all`}
            />
          </div>
          {errors.amount && (
            <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1">
              <span>●</span> {errors.amount}
            </p>
          )}
        </div>

        {/* Transaction Fee (Editable) */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
            Transaction Fee <span className="text-[#C41230]">*</span>
          </label>
          <input
            type="text"
            name="fee"
            value={formData.fee}
            onChange={handleChange}
            placeholder="e.g. Rs. 0.00"
            autoComplete="off"
            className={`w-full px-4 py-2.5 bg-gray-50 border ${
              errors.fee ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:ring-red-50'
            } rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:border-[#C41230] transition-all`}
          />
          <p className="text-[10px] text-gray-400 mt-1.5">
            You can customize the fee displayed on the receipt (e.g. "Rs. 0.00", "Free" etc.)
          </p>
          {errors.fee && (
            <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1">
              <span>●</span> {errors.fee}
            </p>
          )}
        </div>
      </div>

      {/* Advanced Settings Group */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        <button
          type="button"
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
          className="w-full flex items-center justify-between border-b border-gray-100 pb-3 text-left focus:outline-none group cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-50 text-amber-700 rounded-lg group-hover:bg-amber-100 transition-colors">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-gray-900 font-display tracking-tight">
                Advance Settings
              </h3>
              <p className="text-[10px] text-gray-400 font-medium">
                Customize layout styling & amount size
              </p>
            </div>
          </div>
          {isAdvancedOpen ? (
            <ChevronUp className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
          )}
        </button>

        {isAdvancedOpen && (
          <div className="space-y-4 pt-1 animate-fadeIn">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                Amount Font Size
              </label>
              <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
                <button
                  type="button"
                  onClick={() => setAmountSize(Math.max(20, amountSize - 1))}
                  className="w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-gray-300 active:scale-90 text-gray-700 hover:text-gray-900 font-bold rounded-lg transition-all shadow-sm cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                
                <div className="flex-1 text-center">
                  <span className="text-sm font-black text-gray-800 font-mono bg-white px-3 py-1.5 rounded-md border border-gray-150 shadow-inner">
                    {amountSize}px
                  </span>
                  <p className="text-[9px] text-gray-400 font-medium mt-1.5">
                    Recommended: 32px - 36px (matches reference)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setAmountSize(Math.min(55, amountSize + 1))}
                  className="w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-gray-300 active:scale-90 text-gray-700 hover:text-gray-900 font-bold rounded-lg transition-all shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => setAmountSize(30)}
                  className={`flex-1 py-1 px-2.5 text-[10px] font-bold rounded-lg transition-all border ${
                    amountSize === 30 
                      ? 'bg-amber-50 border-amber-200 text-amber-700 font-extrabold' 
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  Small (30px)
                </button>
                <button
                  type="button"
                  onClick={() => setAmountSize(34)}
                  className={`flex-1 py-1 px-2.5 text-[10px] font-bold rounded-lg transition-all border ${
                    amountSize === 34 
                      ? 'bg-amber-50 border-amber-200 text-amber-700 font-extrabold' 
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  Normal (34px)
                </button>
                <button
                  type="button"
                  onClick={() => setAmountSize(42)}
                  className={`flex-1 py-1 px-2.5 text-[10px] font-bold rounded-lg transition-all border ${
                    amountSize === 42 
                      ? 'bg-amber-50 border-amber-200 text-amber-700 font-extrabold' 
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  Large (42px)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Trigger Buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleFormReset}
          className="flex-1 py-3 px-4 border border-gray-200 hover:bg-gray-50 active:scale-95 text-gray-700 text-sm font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
        >
          Reset Form
        </button>

        <button
          type="submit"
          className="flex-[2] py-3 px-6 bg-gradient-to-r from-[#C41230] to-[#E31D3B] hover:from-[#A80D26] hover:to-[#C41230] active:scale-[0.98] text-white text-sm font-bold rounded-2xl transition-all shadow-md shadow-red-100 flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          Generate Receipt
        </button>
      </div>
    </form>
  );
}
