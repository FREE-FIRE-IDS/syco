import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  ChevronDown, 
  FileText, 
  RotateCcw, 
  ArrowLeft,
  X,
  Share2,
  Download,
  Copy,
  CheckCircle,
  Clock,
  Check,
  Shield,
  Smartphone,
  Info
} from 'lucide-react';
import { Transaction } from '../types';

interface TransactionHistoryPreviewProps {
  transactions: Transaction[];
  onSelectReceipt: (tx: Transaction) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

export default function TransactionHistoryPreview({
  transactions,
  onSelectReceipt,
  triggerToast
}: TransactionHistoryPreviewProps) {
  // Tabs: 'All' or 'Spending'
  const [activeTab, setActiveTab] = useState<'All' | 'Spending'>('All');

  // Interactive filters
  const [dateFilter, setDateFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showReceived, setShowReceived] = useState<boolean>(true);
  const [showSent, setShowSent] = useState<boolean>(true);

  // Calculate dynamic totals based on the complete unfiltered list of transactions
  const totalReceivedVal = transactions
    .filter((tx) => tx.type === 'Received')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSentVal = transactions
    .filter((tx) => tx.type === 'Sent')
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Apply filters to current display list
  const filteredTransactions = transactions.filter((tx) => {
    // Type filters
    if (tx.type === 'Received' && !showReceived) return false;
    if (tx.type === 'Sent' && !showSent) return false;

    // Date filters
    if (dateFilter !== 'All') {
      if (!tx.date.toLowerCase().includes(dateFilter.toLowerCase())) return false;
    }

    // Category / Spending filter
    if (activeTab === 'Spending' && tx.type !== 'Sent') return false; // Spending shows only debits

    return true;
  });

  // Helper to split decimal and integer parts for perfect screenshot styling
  const formatAmountSuperscript = (amount: number) => {
    const parts = amount.toFixed(2).split('.');
    return (
      <span className="font-extrabold tracking-tight text-gray-900 font-sans whitespace-nowrap">
        Rs. {parts[0]}<span className="text-[0.75em] font-extrabold ml-0.5 align-baseline">.{parts[1]}</span>
      </span>
    );
  };

  // Group transactions by a string key like "date | time"
  const groups: { header: string; items: Transaction[] }[] = [];
  
  const sortedTransactions = [...filteredTransactions];
  
  sortedTransactions.forEach((tx) => {
    const headerKey = `${tx.date} | ${tx.time}`;
    const existingGroup = groups.find((g) => g.header === headerKey);
    if (existingGroup) {
      existingGroup.items.push(tx);
    } else {
      groups.push({ header: headerKey, items: [tx] });
    }
  });

  return (
    <div data-capture="raast-inner-container" className="w-full h-full min-h-[580px] flex flex-col bg-white select-none">
      
      {/* TOP BAR EXACTLY LIKE THE REFERENCE */}
      <div className="bg-[#1C1C1E] text-white py-4.5 px-4 flex items-center justify-between shadow-xs shrink-0 border-b border-white/5">
        <button 
          type="button" 
          onClick={() => triggerToast('Going back...', 'info')}
          className="p-1 text-white hover:text-gray-300 active:scale-90 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </button>
        <h1 className="text-[15px] font-extrabold tracking-wide font-sans text-white uppercase select-none">
          Transaction History
        </h1>
        <div className="w-5 h-5" /> {/* Spacer */}
      </div>

      {/* TABS SEGMENTED CONTROL */}
      <div className="flex bg-[#F2F2F7] w-full shrink-0 border-b border-gray-200">
        <button
          type="button"
          onClick={() => {
            setActiveTab('All');
            triggerToast('Showing All Payments history', 'success');
          }}
          className={`flex-1 py-3 text-center text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
            activeTab === 'All'
              ? 'bg-white text-gray-950 font-black'
              : 'bg-[#F2F2F7] text-gray-400'
          }`}
        >
          All Payments
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('Spending');
            triggerToast('Showing Spending / Debits breakdown', 'success');
          }}
          className={`flex-1 py-3 text-center text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
            activeTab === 'Spending'
              ? 'bg-white text-gray-950 font-black'
              : 'bg-[#F2F2F7] text-gray-400'
          }`}
        >
          Spending
        </button>
      </div>

      {/* SUMMARY STATS ROW */}
      <div className="flex items-center justify-between px-4 py-4 bg-white border-b border-gray-100 shrink-0 select-none">
        {/* Received */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#EAFDF5] flex items-center justify-center shrink-0 border border-emerald-100/10">
            <ArrowDownLeft className="w-5 h-5 text-[#22C55E] stroke-[2.5]" />
          </div>
          <div className="text-left">
            <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider">Received</span>
            <span className="block text-[17px] font-extrabold text-gray-900 tracking-tight leading-none mt-0.5">
              {formatAmountSuperscript(totalReceivedVal)}
            </span>
          </div>
        </div>

        {/* Sent */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#FFF1F2] flex items-center justify-center shrink-0 border border-rose-100/10">
            <ArrowUpRight className="w-5 h-5 text-[#F43F5E] stroke-[2.5]" />
          </div>
          <div className="text-left">
            <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider">Sent</span>
            <span className="block text-[17px] font-extrabold text-gray-900 tracking-tight leading-none mt-0.5">
              {formatAmountSuperscript(totalSentVal)}
            </span>
          </div>
        </div>
      </div>

      {/* FILTERS HORIZONTAL ROW */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto scrollbar-none bg-white border-b border-gray-100 shrink-0">
        {/* Date Dropdown Filter */}
        <button
          type="button"
          onClick={() => {
            const next = dateFilter === 'All' ? 'August' : dateFilter === 'August' ? 'July' : 'All';
            setDateFilter(next);
            triggerToast(`Filtering by month: ${next}`, 'info');
          }}
          className="px-3.5 py-1.5 bg-white border border-gray-300 rounded-full text-[11px] font-bold text-gray-700 flex items-center gap-1 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          <span>Date {dateFilter !== 'All' ? `(${dateFilter})` : ''}</span>
          <ChevronDown className="w-3 h-3 text-gray-500" />
        </button>

        {/* Categories Dropdown Filter */}
        <button
          type="button"
          onClick={() => triggerToast('Categories filter clicked', 'info')}
          className="px-3.5 py-1.5 bg-white border border-gray-300 rounded-full text-[11px] font-bold text-gray-700 flex items-center gap-1 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          <span>Categories</span>
          <ChevronDown className="w-3 h-3 text-gray-500" />
        </button>

        {/* Received Filter Toggle */}
        <button
          type="button"
          onClick={() => {
            setShowReceived(!showReceived);
            triggerToast(showReceived ? 'Filtered out Received' : 'Showing Received', 'info');
          }}
          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer border ${
            showReceived 
              ? 'bg-white border-gray-900 text-gray-900' 
              : 'bg-gray-50 border-gray-200 text-gray-400'
          }`}
        >
          <span className="text-[10px] text-emerald-500 font-extrabold">↘</span>
          <span>Received</span>
        </button>

        {/* Sent Filter Toggle */}
        <button
          type="button"
          onClick={() => {
            setShowSent(!showSent);
            triggerToast(showSent ? 'Filtered out Sent' : 'Showing Sent', 'info');
          }}
          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer border ${
            showSent 
              ? 'bg-white border-gray-900 text-gray-900' 
              : 'bg-gray-50 border-gray-200 text-gray-400'
          }`}
        >
          <span className="text-[10px] text-[#F43F5E] font-extrabold">↗</span>
          <span>Sent</span>
        </button>
      </div>

      {/* DYNAMIC LIST HEADER ROW */}
      <div className="px-4 py-3 bg-[#F8F9FA] flex items-center justify-between border-b border-gray-100 shrink-0">
        <div className="text-left">
          <h3 className="text-xs font-extrabold text-gray-700 leading-none">
            Last {filteredTransactions.length} transactions
          </h3>
          <p className="text-[10px] text-gray-400 font-bold mt-1 flex items-center gap-1">
            <RotateCcw className="w-3.5 h-3.5 text-gray-400 animate-spin" />
            <span>Update in 2 hours</span>
          </p>
        </div>

        {/* Yellow Statement Button */}
        <button
          type="button"
          onClick={() => triggerToast('Statement generation is ready!', 'success')}
          className="py-1.5 px-3.5 bg-[#FDE598] hover:bg-[#FDD96B] active:scale-95 text-gray-950 font-bold text-[11px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Statement</span>
        </button>
      </div>

      {/* TRANSACTIONS LIST CANVAS */}
      <div data-capture="raast-scroll-list" className="flex-1 overflow-y-auto px-4 bg-white divide-y divide-gray-100 pb-4">
        {groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
            <Info className="w-8 h-8 text-gray-300 mb-2" />
            <span className="text-xs font-bold uppercase tracking-wider">No Transactions Found</span>
            <p className="text-xs text-gray-400 mt-1 max-w-[200px] leading-relaxed">
              Try adjusting the filters or use the forms to insert transactions.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.header} className="py-4 text-left">
              {/* Date Divider exactly as image */}
              <div className="text-[11px] font-bold text-gray-400 mb-3 uppercase tracking-wide">
                {group.header}
              </div>

              <div className="space-y-4">
                {group.items.map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex items-center justify-between gap-3 group transition-all"
                  >
                    {/* Left Arrow Icon (NO circle background, exactly like image) */}
                    <div className="shrink-0 pl-1">
                      {tx.type === 'Received' ? (
                        <ArrowDownLeft className="w-5 h-5 text-[#22C55E] stroke-[3]" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5 text-[#EF4444] stroke-[3]" />
                      )}
                    </div>

                    {/* Transaction Metadata Text */}
                    <div className="flex-1 min-w-0">
                      <span className="block text-[12px] font-medium text-gray-600 leading-normal">
                        {tx.remarks || 'Money Transfer'}
                      </span>
                      <span className="block text-[15px] font-extrabold text-gray-900 tracking-tight mt-1 leading-normal">
                        Rs. {tx.amount.toFixed(2)}
                      </span>
                      <span className="block text-[10px] font-medium text-gray-400 mt-1 uppercase truncate leading-normal">
                        {tx.paymentMethod}
                      </span>
                    </div>

                    {/* Action Buttons on Right */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {tx.type === 'Sent' && (
                        <button
                          type="button"
                          onClick={() => {
                            triggerToast('Initiating repeat transfer...', 'info');
                          }}
                          className="py-1 px-3 border border-gray-300 hover:border-gray-500 active:scale-95 text-gray-700 hover:text-gray-900 font-bold text-[10px] rounded-full transition-all cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          <RotateCcw className="w-3 h-3 text-gray-500" />
                          <span>Repeat</span>
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => onSelectReceipt(tx)}
                        className="py-1 px-3 border border-gray-300 hover:border-gray-500 active:scale-95 text-gray-700 hover:text-gray-900 font-bold text-[10px] rounded-full transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <FileText className="w-3 h-3 text-gray-500" />
                        <span>Receipt</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Home indicator bar inside mobile frame */}
      <div className="bg-white py-2 flex items-center justify-center shrink-0 border-t border-gray-50">
        <div className="w-24 h-1 bg-gray-200 rounded-full" />
      </div>

    </div>
  );
}
