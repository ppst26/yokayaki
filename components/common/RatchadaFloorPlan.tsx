"use client";

import React, { useState } from 'react';
import { ChefHat, BellRing, LayoutGrid, MapPin } from 'lucide-react';
import { getTableMeta, RATCHADA_BAR_TABLES, RATCHADA_DINING_TABLES } from '@/lib/floorLayout';
import { TableCard } from './TableCard';

export interface FloorTableItem {
  id: string;
  table_number: number;
  status: 'vacant' | 'occupied' | 'checking_out';
  updated_at?: string;
}

interface RatchadaFloorPlanProps<T extends FloorTableItem = FloorTableItem> {
  tables: T[];
  onTableClick: (table: T) => void;
}

export const RatchadaFloorPlan = <T extends FloorTableItem>({
  tables,
  onTableClick,
}: RatchadaFloorPlanProps<T>) => {
  const [viewMode, setViewMode] = useState<'plan' | 'grid'>('plan');

  // Helper หาข้อมูลโต๊ะตาม table_number
  const getTable = (num: number): T | undefined => tables.find(t => t.table_number === num);

  // Render เก้าอี้กลม (Chairs) สไตล์ 2D Architecture
  const renderChairs = (count = 2) => (
    <div className="flex justify-around items-center w-full px-2">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-slate-200 dark:bg-neutral-800 border border-slate-300/70 dark:border-neutral-700/70"
        />
      ))}
    </div>
  );

  // Render โต๊ะอาหาร (โต๊ะ 1, 2, 3, 4, 5) — ใช้สีเดิมของ TableCard ตามสถานะ
  const renderDiningTable = (tableNumber: number, seats = 4) => {
    const table = getTable(tableNumber);
    const meta = getTableMeta(tableNumber, 'ratchada');
    const status = table?.status ?? 'vacant';
    const isOccupied = status === 'occupied';
    const isCheckingOut = status === 'checking_out';

    const cardStyle = isCheckingOut
      ? 'bg-gradient-to-br from-red-600 via-rose-600 to-red-700 text-white shadow-xl shadow-red-600/40 animate-pulse ring-4 ring-red-400/50 border-transparent'
      : isOccupied
      ? 'bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20 border-transparent'
      : 'app-card text-slate-900 dark:text-neutral-100 hover:border-slate-300 dark:hover:border-white/15';

    return (
      <div className="flex flex-col items-center gap-1 w-full max-w-[200px] mx-auto select-none">
        {/* เก้าอี้แถวบน */}
        {renderChairs(seats === 2 ? 1 : 2)}

        {/* การ์ดโต๊ะ (สีเดิมของ TableCard) */}
        <button
          type="button"
          onClick={() => table && onTableClick(table)}
          disabled={!table}
          className={`w-full py-2.5 px-3 rounded-2xl transition-all duration-200 cursor-pointer active:scale-[0.98] flex flex-col items-center justify-center gap-1 ${cardStyle}`}
          title={`${meta.label} (${meta.capacityLabel}) - ${status === 'vacant' ? 'ว่าง' : status === 'occupied' ? 'มีลูกค้า' : 'เรียกเช็คบิล'}`}
        >
          {/* ชื่อโต๊ะ + จำนวนที่นั่ง */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <span
              className={`text-sm sm:text-base font-bold tracking-tight ${
                isOccupied || isCheckingOut ? 'text-white' : 'text-slate-900 dark:text-white'
              }`}
            >
              {meta.label}
            </span>
            <span
              className={`text-[10px] sm:text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                isOccupied || isCheckingOut
                  ? 'bg-black/20 text-white/90'
                  : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400'
              }`}
            >
              {meta.capacityLabel}
            </span>
          </div>

          {/* จุดสถานะ + ข้อความ (สีเดิมของ TableCard) */}
          {isCheckingOut ? (
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
              <span className="text-xs font-semibold text-white">เรียกเช็คบิล</span>
              <BellRing className="w-3.5 h-3.5 text-white animate-bounce" />
            </div>
          ) : isOccupied ? (
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white shrink-0" />
              <span className="text-xs font-semibold text-white">มีลูกค้า</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                ว่าง
              </span>
            </div>
          )}
        </button>

        {/* เก้าอี้แถวล่าง */}
        {renderChairs(seats === 2 ? 1 : 2)}
      </div>
    );
  };

  // Render เก้าอี้บาร์กลม (บาร์ 1-7: table_number 6-12) — ใช้สีเดิมของ TableCard ตามสถานะ
  const renderBarStool = (stoolNumber: number) => {
    const tableNumber = stoolNumber + 5; // Stool 1 -> table_number 6, Stool 7 -> table_number 12
    const table = getTable(tableNumber);
    const meta = getTableMeta(tableNumber, 'ratchada');
    const status = table?.status ?? 'vacant';
    const isOccupied = status === 'occupied';
    const isCheckingOut = status === 'checking_out';

    const stoolStyle = isCheckingOut
      ? 'bg-gradient-to-br from-red-600 via-rose-600 to-red-700 text-white shadow-lg shadow-red-600/40 animate-pulse ring-4 ring-red-400/50 border-transparent'
      : isOccupied
      ? 'bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20 border-transparent'
      : 'app-card text-slate-900 dark:text-neutral-100 hover:border-slate-300 dark:hover:border-white/15';

    return (
      <button
        key={stoolNumber}
        type="button"
        onClick={() => table && onTableClick(table)}
        disabled={!table}
        title={`${meta.label} (1 ที่นั่ง) - ${status === 'vacant' ? 'ว่าง' : status === 'occupied' ? 'มีลูกค้า' : 'เรียกเช็คบิล'}`}
        className="group flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
      >
        <span
          className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-150 ${stoolStyle}`}
        >
          <span>{stoolNumber}</span>
          {/* จุดสถานะมุม */}
          <span
            className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-neutral-900 ${
              isCheckingOut
                ? 'bg-red-500 animate-ping'
                : isOccupied
                ? 'bg-amber-400'
                : 'bg-emerald-500 dark:bg-emerald-400'
            }`}
          />
        </span>

        <div className="flex flex-col items-start leading-tight">
          <span className="text-xs font-bold text-slate-800 dark:text-neutral-200">
            บาร์ {stoolNumber}
          </span>
          <span
            className={`text-[10px] font-semibold ${
              isCheckingOut
                ? 'text-red-600 dark:text-red-400'
                : isOccupied
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {isCheckingOut ? 'เช็คบิล' : isOccupied ? 'มีลูกค้า' : 'ว่าง'}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* View Switcher Bar */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-neutral-300">
          <MapPin className="w-4 h-4 text-red-600 dark:text-red-400" />
          <span>สาขา 2 (รัชดา) • 12 จุดบริการ</span>
        </div>

        <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-neutral-800 text-xs font-semibold">
          <button
            onClick={() => setViewMode('plan')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
              viewMode === 'plan'
                ? 'bg-white dark:bg-neutral-900 text-red-600 dark:text-red-400 font-bold shadow-xs'
                : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900'
            }`}
          >
            <span>ผังร้าน 2D</span>
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-neutral-900 text-red-600 dark:text-red-400 font-bold shadow-xs'
                : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>แบบการ์ด</span>
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        /* โหมด Grid Card ปกติสำหรับกดเร็ว */
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              โต๊ะอาหาร (5 โต๊ะ)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {RATCHADA_DINING_TABLES.map(num => {
                const t = getTable(num);
                if (!t) return null;
                return <TableCard key={t.id} table={t} onClick={() => onTableClick(t)} />;
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              เคาน์เตอร์บาร์ (7 ที่นั่ง)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RATCHADA_BAR_TABLES.map(num => {
                const t = getTable(num);
                if (!t) return null;
                return <TableCard key={t.id} table={t} compact onClick={() => onTableClick(t)} />;
              })}
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================
           ผัง 2D Layout เดิม — ใช้สีการ์ดและสีสถานะเดียวกับ TableCard
           ======================================================== */
        <div className="relative w-full rounded-[28px] border border-slate-200 dark:border-neutral-800 bg-slate-50/70 dark:bg-neutral-900/30 p-3 sm:p-5 shadow-xs overflow-hidden">
          
          {/* แถวบนสุด (Top Wall): ครัว (ซ้าย) + ทางเข้าครัว (กลาง) + ตู้เย็น (ขวา) */}
          <div className="grid grid-cols-12 gap-2 mb-4 items-stretch">
            {/* ครัว */}
            <div className="col-span-5 pointer-events-none select-none rounded-2xl border-2 border-dashed border-red-300/80 dark:border-red-500/40 bg-red-50/60 dark:bg-red-950/20 p-3 flex flex-col items-center justify-center">
              <ChefHat className="w-5 h-5 text-red-500 dark:text-red-400 mb-0.5" />
              <span className="text-sm font-bold tracking-wide text-red-600 dark:text-red-400">ครัว</span>
            </div>

            {/* ทางเข้าครัว */}
            <div className="col-span-5 pointer-events-none select-none rounded-2xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-white/60 dark:bg-neutral-900/40 p-3 flex items-center justify-center">
              <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-neutral-400 tracking-tight">
                ทางเข้าครัว
              </span>
            </div>

            {/* ตู้เย็น */}
            <div className="col-span-2 pointer-events-none select-none rounded-2xl border border-slate-200 dark:border-neutral-800 bg-slate-100/80 dark:bg-neutral-900/60 text-slate-500 dark:text-neutral-400 p-2 flex items-center justify-center text-center text-xs font-semibold">
              ตู้เย็น
            </div>
          </div>

          {/* โซนหลักกลางร้าน (Main Area): ฝั่งซ้าย vs ฝั่งขวา */}
          <div className="grid grid-cols-12 gap-3 sm:gap-4 items-start">
            
            {/* ---------------- ฝั่งซ้าย (5 คอลัมน์) ---------------- */}
            <div className="col-span-5 space-y-6">
              
              {/* เคาน์เตอร์บาร์ส่วนเลี้ยวแนวนอน */}
              <div className="relative w-full h-24 rounded-2xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-slate-100/70 dark:bg-neutral-800/40 p-2 flex flex-col items-center justify-center select-none pointer-events-none">
                <span className="text-[11px] font-bold text-slate-600 dark:text-neutral-300 text-center leading-tight">
                  เคาน์เตอร์บาร์<br />(7 ที่นั่ง)
                </span>
              </div>

              {/* โต๊ะ 1 (4 ที่นั่ง) */}
              <div className="pt-2">
                {renderDiningTable(1, 4)}
              </div>

              {/* โต๊ะ 2 (4 ที่นั่ง) */}
              <div className="pt-2">
                {renderDiningTable(2, 4)}
              </div>
            </div>

            {/* ---------------- ฝั่งขวา (7 คอลัมน์) ---------------- */}
            <div className="col-span-7 space-y-4">
              
              {/* เคาน์เตอร์บาร์แนวตั้ง + เก้าอี้บาร์ 1-7 เรียงแถวแนวตั้ง */}
              <div className="flex items-start gap-3 pl-1">
                {/* แถบเคาน์เตอร์บาร์แนวตั้ง */}
                <div className="w-7 sm:w-9 self-stretch min-h-[290px] rounded-xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-slate-100/70 dark:bg-neutral-800/40 flex flex-col items-center justify-center pointer-events-none select-none">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-neutral-500 -rotate-90 whitespace-nowrap tracking-wider">
                    BAR COUNTER
                  </span>
                </div>

                {/* เก้าอี้บาร์ 1 ถึง 7 เรียงแนวตั้ง */}
                <div className="flex flex-col justify-between py-1 gap-2.5 sm:gap-3">
                  {[1, 2, 3, 4, 5, 6, 7].map(stoolNum => renderBarStool(stoolNum))}
                </div>
              </div>

              {/* เส้นแบ่งพื้นที่ใต้บาร์ */}
              <div className="border-t border-dashed border-slate-200 dark:border-neutral-800 my-2" />

              {/* โต๊ะ 3 (2 ที่นั่ง) — อยู่ใต้บาร์ 7 พอดี */}
              <div className="pt-1">
                {renderDiningTable(3, 2)}
              </div>

              {/* โต๊ะ 4 (4 ที่นั่ง) */}
              <div className="pt-2">
                {renderDiningTable(4, 4)}
              </div>

              {/* โต๊ะ 5 (4 ที่นั่ง) */}
              <div className="pt-2">
                {renderDiningTable(5, 4)}
              </div>
            </div>

          </div>

          {/* แถวล่างสุด (Bottom Wall): ทางเข้า (หน้าร้าน) */}
          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-neutral-800 flex items-center justify-between gap-2">
            <div className="w-16 sm:w-24 h-7 rounded-lg border border-dashed border-slate-300 dark:border-neutral-700 bg-slate-100/60 dark:bg-neutral-800/40" />

            {/* ทางเข้าหน้าร้าน ตรงกลาง */}
            <div className="flex flex-col items-center justify-center">
              <span className="text-red-500 text-xs sm:text-sm font-black leading-none animate-bounce">
                ▲
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                ทางเข้า (หน้าร้าน)
              </span>
            </div>

            <div className="w-16 sm:w-24 h-7 rounded-lg border border-dashed border-slate-300 dark:border-neutral-700 bg-slate-100/60 dark:bg-neutral-800/40" />
          </div>

        </div>
      )}
    </div>
  );
};
