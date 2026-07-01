import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Copy, 
  Edit3, 
  Sparkles, 
  Coins, 
  User, 
  CreditCard, 
  Calendar, 
  Clock, 
  Hash, 
  Activity, 
  FileText,
  RefreshCw,
  PlusCircle,
  HelpCircle
} from 'lucide-react';
import { Transaction } from '../types';
import { generateRandomTID } from '../utils';

interface TransactionHistoryFormProps {
  transactions: Transaction[];
  onAddTransaction: (tx: Transaction) => void;
  onUpdateTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onDuplicateTransaction: (tx: Transaction) => void;
  onSetTransactions: (txs: Transaction[]) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

// Dynamic generators
const SENDER_NAMES = [
  'Muhammad Dilawar', 'Dilawar Khan', 'Mubashir Ali', 'Ayesha Bibi', 
  'Kamran Akmal', 'Zainab Fatima', 'Bilal Ahmed', 'Sana Khan'
];
const RECEIVER_NAMES = [
  'Mubashir Ali', 'Muhammad Dilawar', 'Zia-ur-Rehman', 'Hamza Abbasi', 
  'Saba Qamar', 'Tariq Jamil', 'Yasmin Rashid', 'Asif Ali'
];
const PAYMENT_METHODS = [
  'RAAST - PK*********************5785',
  'Transfer(B2C)',
  'RAAST - PK*********************1234',
  'Meezan-IBFT',
  'HBL Direct Pay',
  'EasyPaisa wallet'
];

export default function TransactionHistoryForm({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onDuplicateTransaction,
  onSetTransactions,
  triggerToast
}: TransactionHistoryFormProps) {
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  
  // Local form state
  const [senderName, setSenderName] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [senderAccount, setSenderAccount] = useState('');
  const [receiverAccount, setReceiverAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [tid, setTid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [type, setType] = useState<'Sent' | 'Received'>('Sent');
  const [status, setStatus] = useState('Successful');
  const [remarks, setRemarks] = useState('Money Transfer');

  // Helpers to reset form fields
  const resetForm = () => {
    setSenderName('');
    setReceiverName('');
    setSenderAccount('');
    setReceiverAccount('');
    setAmount('');
    setDate('03 August, 2025');
    setTime('02:35 PM');
    setTid(generateRandomTID());
    setPaymentMethod('RAAST - PK*********************5785');
    setType('Sent');
    setStatus('Successful');
    setRemarks('Money Transfer');
    setEditingTxId(null);
  };

  // Pre-populate form with specific transaction for editing
  const handleStartEdit = (tx: Transaction) => {
    setEditingTxId(tx.id);
    setSenderName(tx.senderName);
    setReceiverName(tx.receiverName);
    setSenderAccount(tx.senderAccount);
    setReceiverAccount(tx.receiverAccount);
    setAmount(tx.amount.toString());
    setDate(tx.date);
    setTime(tx.time);
    setTid(tx.tid);
    setPaymentMethod(tx.paymentMethod);
    setType(tx.type);
    setStatus(tx.status);
    setRemarks(tx.remarks);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      triggerToast('Please enter a valid positive amount', 'error');
      return;
    }

    const txData: Transaction = {
      id: editingTxId || crypto.randomUUID(),
      senderName: senderName || 'Dilawar Khan',
      receiverName: receiverName || 'Mubashir Ali',
      senderAccount: senderAccount || 'PK50MEZN0000001234567890',
      receiverAccount: receiverAccount || 'PK23HBLB0000009876543210',
      amount: parseFloat(amount),
      date: date || '03 August, 2025',
      time: time || '02:35 PM',
      tid: tid || generateRandomTID(),
      paymentMethod: paymentMethod || 'RAAST - PK*********************5785',
      type: type,
      status: status || 'Successful',
      remarks: remarks || 'Money Transfer'
    };

    if (editingTxId) {
      onUpdateTransaction(txData);
      triggerToast('Transaction updated successfully', 'success');
    } else {
      onAddTransaction(txData);
      triggerToast('Transaction added successfully', 'success');
    }
    resetForm();
  };

  // Generate dynamic pre-filled transactions matching the screenshot perfectly or custom sizing
  const handleBulkGenerate = (count: number) => {
    const list: Transaction[] = [];
    
    // Screenshot matches:
    // Row 1: Sent, 1.86, RAAST - PK...5785, "03 August, 2025 | 02:35 PM"
    // Row 2: Received, 1.00, Transfer(B2C), "03 August, 2025 | 02:35 PM"
    // Row 3: Sent, 65.00, RAAST - PK...5785, "03 August, 2025 | 02:35 PM"
    // Row 4: Received, 1.00, Transfer(B2C), "19 July, 2025 | 09:11 AM"

    const screenshotData: Transaction[] = [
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
    ];

    if (count === 4) {
      onSetTransactions(screenshotData);
      triggerToast('Generated 4 screenshot-match transactions!', 'success');
      return;
    }

    // Otherwise, generate specified amount dynamically
    for (let i = 0; i < count; i++) {
      const isSent = Math.random() > 0.4;
      const amountVal = parseFloat((Math.random() * 5000 + 5).toFixed(2));
      const hours = Math.floor(Math.random() * 12) + 1;
      const minutes = String(Math.floor(Math.random() * 60)).padStart(2, '0');
      const ampm = Math.random() > 0.5 ? 'PM' : 'AM';
      
      list.push({
        id: `gen-tx-${i}-${Date.now()}`,
        senderName: SENDER_NAMES[Math.floor(Math.random() * SENDER_NAMES.length)],
        receiverName: RECEIVER_NAMES[Math.floor(Math.random() * RECEIVER_NAMES.length)],
        senderAccount: 'PK' + Math.floor(100000 + Math.random() * 900000) + 'MEZN000000' + Math.floor(1000000000 + Math.random() * 9000000000),
        receiverAccount: 'PK' + Math.floor(100000 + Math.random() * 900000) + 'HBLB000000' + Math.floor(1000000000 + Math.random() * 9000000000),
        amount: amountVal,
        date: i < 3 ? '03 August, 2025' : '19 July, 2025',
        time: `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`,
        tid: String(Math.floor(100000000000 + Math.random() * 900000000000)),
        paymentMethod: PAYMENT_METHODS[Math.floor(Math.random() * PAYMENT_METHODS.length)],
        type: isSent ? 'Sent' : 'Received',
        status: 'Successful',
        remarks: 'Money Transfer'
      });
    }

    onSetTransactions(list);
    triggerToast(`Successfully generated ${count} dynamic transactions!`, 'success');
  };

  return (
    <div className="space-y-6 text-gray-800">
      {/* Dynamic generator shortcuts */}
      <div className="bg-gray-50 rounded-2xl p-4 border border-gray-150 shadow-inner space-y-3.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
          <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider">
            Fast Data Injectors (Dynamic History)
          </h3>
        </div>
        <p className="text-[11px] text-gray-500 leading-normal">
          Instantly generate realistic mock transactions to test different card volumes and totals.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleBulkGenerate(4)}
            className="flex-1 min-w-[120px] py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer text-center"
          >
            Screenshot Match (4 Tx)
          </button>
          <button
            type="button"
            onClick={() => handleBulkGenerate(1)}
            className="py-1.5 px-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
          >
            1 Tx
          </button>
          <button
            type="button"
            onClick={() => handleBulkGenerate(2)}
            className="py-1.5 px-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
          >
            2 Tx
          </button>
          <button
            type="button"
            onClick={() => handleBulkGenerate(5)}
            className="py-1.5 px-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
          >
            5 Tx
          </button>
          <button
            type="button"
            onClick={() => handleBulkGenerate(10)}
            className="py-1.5 px-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
          >
            10 Tx
          </button>
          <button
            type="button"
            onClick={() => {
              onSetTransactions([]);
              triggerToast('Cleared all transactions. Ready for unlimited inputs!', 'info');
            }}
            className="py-1.5 px-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Main Admin Form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-sm text-gray-900 font-display">
              {editingTxId ? 'Edit Transaction Details' : 'Add New Transaction'}
            </h3>
          </div>
          {editingTxId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[10px] font-black text-gray-400 hover:text-gray-600 uppercase"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* Amount & Type Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Amount (Rs.) *
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-xs font-bold text-gray-400">
                Rs.
              </span>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 65.00"
                className="pl-9 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-black rounded-xl outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Transaction Type *
            </label>
            <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setType('Sent')}
                className={`py-1 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${
                  type === 'Sent'
                    ? 'bg-red-500 text-white shadow-xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Sent (Debit)
              </button>
              <button
                type="button"
                onClick={() => setType('Received')}
                className={`py-1 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${
                  type === 'Received'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Received (Credit)
              </button>
            </div>
          </div>
        </div>

        {/* Sender Name & Account */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Sender Name
            </label>
            <div className="relative">
              <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Muhammad Dilawar"
                className="pl-8 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Sender Account
            </label>
            <div className="relative">
              <CreditCard className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={senderAccount}
                onChange={(e) => setSenderAccount(e.target.value)}
                placeholder="PK50MEZN..."
                className="pl-8 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
              />
            </div>
          </div>
        </div>

        {/* Receiver Name & Account */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Receiver Name
            </label>
            <div className="relative">
              <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                placeholder="Mubashir Ali"
                className="pl-8 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Receiver Account
            </label>
            <div className="relative">
              <CreditCard className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={receiverAccount}
                onChange={(e) => setReceiverAccount(e.target.value)}
                placeholder="PK12HBLB..."
                className="pl-8 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
              />
            </div>
          </div>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Date (e.g. 03 August, 2025)
            </label>
            <div className="relative">
              <Calendar className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="03 August, 2025"
                className="pl-8 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Time (e.g. 02:35 PM)
            </label>
            <div className="relative">
              <Clock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="02:35 PM"
                className="pl-8 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
              />
            </div>
          </div>
        </div>

        {/* TID & Method */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                Transaction ID (TID)
              </label>
              <button
                type="button"
                onClick={() => setTid(generateRandomTID())}
                className="text-[9px] text-emerald-600 font-extrabold hover:underline cursor-pointer"
              >
                Auto Gen
              </button>
            </div>
            <div className="relative">
              <Hash className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={tid}
                onChange={(e) => setTid(e.target.value)}
                placeholder="9872543210"
                className="pl-8 pr-2 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Payment Method
            </label>
            <input
              type="text"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              placeholder="RAAST - PK*********************5785"
              className="px-3 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
            />
          </div>
        </div>

        {/* Status & Remarks */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Status Flag
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
            >
              <option value="Successful">Successful</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              Remarks
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Money Transfer"
              className="px-3 py-2 w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white text-gray-800 text-xs font-bold rounded-xl outline-none"
            />
          </div>
        </div>

        {/* Submit action */}
        <button
          type="submit"
          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/10"
        >
          <Plus className="w-4 h-4" />
          {editingTxId ? 'Apply Saved Changes' : 'Insert Transaction'}
        </button>
      </form>

      {/* Transaction Control List (Admin list) */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-emerald-600" />
          <span>Active Transactions List ({transactions.length})</span>
        </h3>

        {transactions.length === 0 ? (
          <div className="text-center py-6 text-xs text-gray-400">
            No active transactions in database. Use injectors above or add one manually.
          </div>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className={`p-3 rounded-xl border transition-all flex justify-between items-center gap-3 ${
                  editingTxId === tx.id 
                    ? 'border-emerald-500 bg-emerald-50/25' 
                    : 'border-gray-100 hover:border-gray-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${tx.type === 'Sent' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                    <span className="font-black text-xs text-gray-900">
                      Rs. {tx.amount.toFixed(2)}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase px-1 py-0.2 bg-gray-100 text-gray-500 rounded font-mono">
                      {tx.type}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 truncate mt-1">
                    {tx.senderName} ➔ {tx.receiverName}
                  </p>
                  <p className="text-[9px] text-gray-400 font-mono mt-0.5">
                    {tx.date} | {tx.time} | TID: {tx.tid}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(tx)}
                    title="Edit transaction parameters"
                    className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDuplicateTransaction(tx);
                      triggerToast('Transaction duplicated!', 'success');
                    }}
                    title="Duplicate transaction"
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTransaction(tx.id);
                      triggerToast('Transaction removed from database', 'info');
                    }}
                    title="Delete transaction"
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
