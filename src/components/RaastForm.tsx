import React from 'react';
import { RaastData } from '../types';
import { Sparkles, RefreshCw, Sliders, Check, HelpCircle } from 'lucide-react';
import { generateRandomTID } from '../utils';

interface RaastFormProps {
  initialData: RaastData;
  onGenerate: (data: RaastData) => void;
  onReset: () => void;
}

export default function RaastForm({
  initialData,
  onGenerate,
  onReset
}: RaastFormProps) {
  const [data, setData] = React.useState<RaastData>(initialData);
  const [selectedField, setSelectedField] = React.useState<string>('receivedAmount');

  React.useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleChange = (field: keyof Omit<RaastData, 'fieldStyles'>, value: string) => {
    const updated = { ...data, [field]: value };
    setData(updated);
    onGenerate(updated);
  };

  const handleStyleChange = (field: string, key: string, value: any) => {
    const updated = {
      ...data,
      fieldStyles: {
        ...data.fieldStyles,
        [field]: {
          ...data.fieldStyles[field],
          [key]: value
        }
      }
    };
    setData(updated);
    onGenerate(updated);
  };

  const regenerateTid = () => {
    const nextTid = generateRandomTID();
    handleChange('box4Value', nextTid);
  };

  const fieldsList = [
    { key: 'receivedAmount', label: 'Received Amount' },
    { key: 'sentAmount', label: 'Sent Amount' },
    { key: 'date', label: 'Date and Time' },
    { key: 'transactionStatus', label: 'Transaction Status' },
    { key: 'box1Label', label: 'Box 1 Label' },
    { key: 'box1Value', label: 'Box 1 Value' },
    { key: 'box2Label', label: 'Box 2 Label' },
    { key: 'box2Value', label: 'Box 2 Value' },
    { key: 'box3Label', label: 'Box 3 Label' },
    { key: 'box3Value', label: 'Box 3 Value' },
    { key: 'box4Label', label: 'Box 4 Label' },
    { key: 'box4Value', label: 'Box 4 Value' },
    { key: 'paymentType', label: 'Payment Type text' },
  ];

  return (
    <div className="space-y-6 text-left">
      <div className="bg-emerald-50 border border-emerald-200/60 rounded-2xl p-4 flex gap-3 items-start">
        <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-800 leading-relaxed">
          <p className="font-extrabold uppercase tracking-wider mb-1">RAAST Pixel-Perfect Overlay Editor</p>
          <p className="font-medium text-emerald-700/90">
            This mode overlays customizable labels and numbers exactly onto the high-fidelity <strong>new.png</strong> Meezan screenshot. Modify the text fields below, and use the sliders to fine-tune alignments and coordinates.
          </p>
        </div>
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
        
        {/* Core Amounts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
              Received Amount
            </label>
            <input
              type="text"
              value={data.receivedAmount}
              onChange={(e) => handleChange('receivedAmount', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-bold text-gray-800 outline-none transition-all"
              placeholder="e.g. 25,000.00"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
              Sent Amount
            </label>
            <input
              type="text"
              value={data.sentAmount}
              onChange={(e) => handleChange('sentAmount', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-bold text-gray-800 outline-none transition-all"
              placeholder="e.g. 25,000.00"
            />
          </div>
        </div>

        {/* Date and Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
              Receipt Date Stamp
            </label>
            <input
              type="text"
              value={data.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-bold text-gray-800 outline-none transition-all"
              placeholder="On 30 Jun 2026 at 11:23 AM"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
              Transaction Status
            </label>
            <input
              type="text"
              value={data.transactionStatus}
              onChange={(e) => handleChange('transactionStatus', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-bold text-gray-800 outline-none transition-all"
              placeholder="Transaction Successful"
            />
          </div>
        </div>

        {/* Info Boxes Grid */}
        <div className="border-t border-gray-100 pt-4 space-y-4">
          <span className="block text-[10.5px] font-extrabold text-emerald-800 uppercase tracking-widest">Metadata Columns</span>

          {/* Row 1: Box 1 & 2 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-100">
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Column 1 Label</label>
              <input
                type="text"
                value={data.box1Label}
                onChange={(e) => handleChange('box1Label', e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800"
              />
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mt-2 mb-1">Column 1 Value</label>
              <input
                type="text"
                value={data.box1Value}
                onChange={(e) => handleChange('box1Value', e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800"
              />
            </div>

            <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-100">
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Column 2 Label</label>
              <input
                type="text"
                value={data.box2Label}
                onChange={(e) => handleChange('box2Label', e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800"
              />
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mt-2 mb-1">Column 2 Value</label>
              <input
                type="text"
                value={data.box2Value}
                onChange={(e) => handleChange('box2Value', e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800"
              />
            </div>
          </div>

          {/* Row 2: Box 3 & 4 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-100">
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Column 3 Label</label>
              <input
                type="text"
                value={data.box3Label}
                onChange={(e) => handleChange('box3Label', e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800"
              />
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mt-2 mb-1">Column 3 Value</label>
              <input
                type="text"
                value={data.box3Value}
                onChange={(e) => handleChange('box3Value', e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800"
              />
            </div>

            <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-100">
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Column 4 Label</label>
              <input
                type="text"
                value={data.box4Label}
                onChange={(e) => handleChange('box4Label', e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800"
              />
              <div className="relative mt-2">
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Column 4 Value</label>
                <input
                  type="text"
                  value={data.box4Value}
                  onChange={(e) => handleChange('box4Value', e.target.value)}
                  className="w-full pr-8 pl-2 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-800 font-mono"
                />
                <button
                  type="button"
                  onClick={regenerateTid}
                  className="absolute right-1.5 bottom-1 p-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded transition-all cursor-pointer"
                  title="Randomize TID"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Channel and Background Choice */}
        <div>
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
            Payment Type Footer Label
          </label>
          <input
            type="text"
            value={data.paymentType}
            onChange={(e) => handleChange('paymentType', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-bold text-gray-800 outline-none transition-all uppercase font-mono"
            placeholder="raast pk money transfer b2c"
          />
        </div>

        {/* ADVANCED COORDINATE CONTROLS */}
        <div className="border-t border-gray-100 pt-4 space-y-4 bg-gray-50/30 p-4 rounded-2xl border border-gray-100">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-black text-emerald-800 uppercase tracking-widest flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-emerald-600" />
              Coordinate Fine-Tuner
            </span>
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold">
              <HelpCircle className="w-3.5 h-3.5 text-gray-300" />
              <span>Adjust exact overlay positions</span>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">
              Select Field to Adjust
            </label>
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 outline-none"
            >
              {fieldsList.map((f) => (
                <option key={f.key} value={f.key}>{f.label}</option>
              ))}
            </select>
          </div>

          {data.fieldStyles[selectedField] && (
            <div className="space-y-4 pt-1 text-xs">
              {/* X position slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-gray-500">
                  <span>Horizontal Alignment (X position)</span>
                  <span className="font-mono text-emerald-600">{data.fieldStyles[selectedField].x}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.5"
                  value={data.fieldStyles[selectedField].x}
                  onChange={(e) => handleStyleChange(selectedField, 'x', parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg"
                />
              </div>

              {/* Y position slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-gray-500">
                  <span>Vertical Alignment (Y position)</span>
                  <span className="font-mono text-emerald-600">{data.fieldStyles[selectedField].y}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={data.fieldStyles[selectedField].y}
                  onChange={(e) => handleStyleChange(selectedField, 'y', parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg"
                />
              </div>

              {/* Sizing and Masking side-by-side */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Font Size</label>
                  <input
                    type="number"
                    min="6"
                    max="36"
                    value={data.fieldStyles[selectedField].size}
                    onChange={(e) => handleStyleChange(selectedField, 'size', parseInt(e.target.value) || 12)}
                    className="w-full px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Mask Width</label>
                  <input
                    type="number"
                    min="10"
                    max="300"
                    value={data.fieldStyles[selectedField].maskW}
                    onChange={(e) => handleStyleChange(selectedField, 'maskW', parseInt(e.target.value) || 50)}
                    className="w-full px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Mask Height</label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={data.fieldStyles[selectedField].maskH}
                    onChange={(e) => handleStyleChange(selectedField, 'maskH', parseInt(e.target.value) || 15)}
                    className="w-full px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs text-center font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Global form submit actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 active:scale-98 text-gray-600 hover:text-gray-800 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all cursor-pointer border border-gray-200 text-center"
          >
            Clear Sheet
          </button>
          
          <button
            type="button"
            onClick={() => onGenerate(data)}
            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Generate Raast</span>
          </button>
        </div>

      </form>
    </div>
  );
}
