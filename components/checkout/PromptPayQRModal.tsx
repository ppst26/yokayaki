"use client";

import React from 'react';
import { X } from 'lucide-react';
import QRCode from 'react-qr-code';

interface PromptPayQRModalProps {
  showQrModal: boolean;
  setShowQrModal: (val: boolean) => void;
  transferAmount: number;
  promptPayId: string;
  merchantName: string;
  generatePromptPayQR: (id: string, amount?: number | null, merchantName?: string) => string;
}

export const PromptPayQRModal: React.FC<PromptPayQRModalProps> = ({
  showQrModal,
  setShowQrModal,
  transferAmount,
  promptPayId,
  merchantName,
  generatePromptPayQR,
}) => {
  if (!showQrModal) return null;

  return (
    <div className="fixed inset-0 app-dialog-backdrop flex items-center justify-center p-4 z-50">
      <div className="app-dialog w-full max-w-sm p-6 shadow-xl relative text-center">
        <button
          onClick={() => setShowQrModal(false)}
          className="absolute top-4 right-4 p-2 bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 rounded-full text-slate-500 dark:text-neutral-400 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
        <h3 className="text-lg font-black text-slate-900 dark:text-neutral-100 mb-1">
          PromptPay QR
        </h3>
        <p className="text-slate-600 dark:text-neutral-300 text-sm font-bold">
          ยอดชำระ {transferAmount.toLocaleString()} บาท
        </p>
        <p className="text-emerald-600 dark:text-emerald-400 text-[11px] mb-4 font-semibold">
          QR แบบไม่ฟิคยอดเงิน (ลูกค้ากรอกยอดโอนเองได้)
        </p>
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 inline-block">
          <QRCode
            value={generatePromptPayQR(promptPayId, undefined, merchantName)}
            size={200}
            level="H"
          />
        </div>
        <p className="text-center text-[10px] text-slate-400 dark:text-neutral-500 mt-4 font-semibold">
          Yokayaki Izakaya • PromptPay
        </p>
      </div>
    </div>
  );
};
