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

  // Render เก้าอี้กลม (Chairs) แนวนอนหรือแนวตั้ง
  const renderChairs = (count = 2, axis: 'row' | 'col' = 'row') => (
    <div
      className={
        axis === 'row'
          ? 'flex justify-around items-center w-full px-2'
          : 'flex flex-col justify-around items-center h-28 sm:h-32 py-1 shrink-0'
      }
    >
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-slate-200 dark:bg-neutral-800 border border-slate-300/70 dark:border-neutral-700/70"
        />
      ))}
    </div>
  );

  // Render โต๊ะอาหาร (โต๊ะ 1, 2, 3, 4, 5) — ใช้สีเดิมของ TableCard ตามสถานะ
  const renderDiningTable = (
    tableNumber: number,
    seats = 4,
    orientation: 'horizontal' | 'vertical' = 'horizontal',
  ) => {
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

    const statusBadge = isCheckingOut ? (
      <div className="flex items-center gap-1">
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
        </span>
        <span className="text-[11px] sm:text-xs font-semibold text-white">เรียกเช็คบิล</span>
        <BellRing className="w-3 h-3 text-white animate-bounce" />
      </div>
    ) : isOccupied ? (
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-white shrink-0" />
        <span className="text-[11px] sm:text-xs font-semibold text-white">มีลูกค้า</span>
      </div>
    ) : (
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />
        <span className="text-[11px] sm:text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          ว่าง
        </span>
      </div>
    );

    if (orientation === 'vertical') {
      return (
        <div className="flex items-center justify-center gap-1 sm:gap-1.5 w-full select-none">
          {/* เก้าอี้ฝั่งซ้าย */}
          {renderChairs(2, 'col')}

          {/* ตัวโต๊ะแนวตั้ง (ช่อง 5 ข้างบาร์) */}
          <button
            type="button"
            onClick={() => table && onTableClick(table)}
            disabled={!table}
            className={`flex-1 max-w-[120px] min-h-[168px] sm:min-h-[200px] py-3 px-1.5 sm:px-2.5 rounded-2xl transition-all duration-200 cursor-pointer active:scale-[0.98] flex flex-col items-center justify-center gap-1.5 ${cardStyle}`}
            title={`${meta.label} (${meta.capacityLabel}) - ${status === 'vacant' ? 'ว่าง' : status === 'occupied' ? 'มีลูกค้า' : 'เรียกเช็คบิล'}`}
          >
            <span
              className={`text-sm sm:text-base font-bold tracking-tight whitespace-nowrap ${
                isOccupied || isCheckingOut ? 'text-white' : 'text-slate-900 dark:text-white'
              }`}
            >
              {meta.label}
            </span>
            <span
              className={`text-[10px] sm:text-[11px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap ${
                isOccupied || isCheckingOut
                  ? 'bg-black/20 text-white/90'
                  : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400'
              }`}
            >
              {meta.capacityLabel}
            </span>
            {statusBadge}
          </button>

          {/* เก้าอี้ฝั่งขวา */}
          {renderChairs(2, 'col')}
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-1 w-full max-w-[210px] mx-auto select-none">
        {/* เก้าอี้แถวบน */}
        {renderChairs(seats === 2 ? 1 : 2, 'row')}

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
          {statusBadge}
        </button>

        {/* เก้าอี้แถวล่าง */}
        {renderChairs(seats === 2 ? 1 : 2, 'row')}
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
        className="group flex items-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 transition-transform"
      >
        <span
          className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-150 shrink-0 ${stoolStyle}`}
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
          <span className="text-[11px] sm:text-xs font-bold text-slate-800 dark:text-neutral-200 whitespace-nowrap">
            บาร์ {stoolNumber}
          </span>
          <span
            className={`text-[10px] font-semibold whitespace-nowrap ${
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
    <div className="w-full max-w-2xl mx-auto space-y-4">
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
           ผัง 2D Layout ตามตำแหน่งล่าสุด:
             โซนบน: เคาน์เตอร์บาร์ (ซ้าย) | บาร์ 1-7 (กลาง) | โต๊ะ 5 (ขวา)
             โซนล่าง: โต๊ะ 1, 2 (ซ้าย) | โต๊ะ 3, 4 (ขวา)
           ======================================================== */
        <div className="relative w-full rounded-[28px] border border-slate-200 dark:border-neutral-800 bg-slate-50/70 dark:bg-neutral-900/30 p-3 sm:p-5 shadow-xs overflow-hidden">
          
          {/* แถวบนสุด (Top Wall): ครัว (ซ้าย) + ทางเข้าครัว (กลาง) + ตู้เย็น (ขวา) */}
          <div className="grid grid-cols-12 gap-2 mb-4 items-stretch">
            {/* ครัว */}
            <div className="col-span-4 pointer-events-none select-none rounded-2xl border-2 border-dashed border-red-300/80 dark:border-red-500/40 bg-red-50/60 dark:bg-red-950/20 p-2.5 sm:p-3 flex flex-col items-center justify-center">
              <ChefHat className="w-5 h-5 text-red-500 dark:text-red-400 mb-0.5" />
              <span className="text-xs sm:text-sm font-bold tracking-wide text-red-600 dark:text-red-400">
                ครัว
              </span>
            </div>

            {/* ทางเข้าครัว */}
            <div className="col-span-5 pointer-events-none select-none rounded-2xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-white/60 dark:bg-neutral-900/40 p-2.5 sm:p-3 flex items-center justify-center">
              <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-neutral-400 tracking-tight">
                ทางเข้าครัว
              </span>
            </div>

            {/* ตู้เย็น */}
            <div className="col-span-3 pointer-events-none select-none rounded-2xl border border-slate-200 dark:border-neutral-800 bg-slate-100/80 dark:bg-neutral-900/60 text-slate-500 dark:text-neutral-400 p-2 flex items-center justify-center text-center text-xs font-semibold">
              ตู้เย็น
            </div>
          </div>

          {/* โซนบน: เคาน์เตอร์บาร์ (ซ้าย) | BAR COUNTER + บาร์ 1-7 (กลาง) | โต๊ะ 5 (ขวา) */}
          <div className="grid grid-cols-12 gap-2 sm:gap-3 items-stretch">
            {/* เคาน์เตอร์บาร์ส่วนเลี้ยว (ซ้าย) */}
            <div className="col-span-3 flex flex-col justify-start">
              <div className="w-full h-24 sm:h-28 rounded-2xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-slate-100/70 dark:bg-neutral-800/40 p-1.5 sm:p-2 flex flex-col items-center justify-center select-none pointer-events-none">
                <span className="text-[10px] sm:text-xs font-bold text-slate-600 dark:text-neutral-300 text-center leading-tight">
                  เคาน์เตอร์บาร์
                  <br />
                  (7 ที่นั่ง)
                </span>
              </div>
            </div>

            {/* เคาน์เตอร์บาร์แนวตั้ง + บาร์ 1 ถึง 7 (กลาง) */}
            <div className="col-span-5 flex items-stretch gap-1.5 sm:gap-2.5 justify-center">
              {/* แถบเคาน์เตอร์บาร์แนวตั้ง */}
              <div className="w-6 sm:w-8 self-stretch rounded-xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-slate-100/70 dark:bg-neutral-800/40 flex flex-col items-center justify-center pointer-events-none select-none shrink-0">
                <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 dark:text-neutral-500 -rotate-90 whitespace-nowrap tracking-wider">
                  BAR COUNTER
                </span>
              </div>

              {/* เก้าอี้บาร์ 1 ถึง 7 เรียงแนวตั้ง */}
              <div className="flex flex-col justify-between py-1 gap-2 sm:gap-2.5">
                {[1, 2, 3, 4, 5, 6, 7].map(stoolNum => renderBarStool(stoolNum))}
              </div>
            </div>

            {/* ช่องที่ 5: โต๊ะ 5 (อยู่ขวาข้างบาร์ 2-6 ใต้ตู้เย็น) */}
            <div className="col-span-4 flex items-center justify-center py-4">
              {renderDiningTable(5, 4, 'vertical')}
            </div>
          </div>

          {/* เส้นแบ่งพื้นที่โซนบาร์และโซนโต๊ะด้านล่าง */}
          <div className="border-t border-dashed border-slate-200 dark:border-neutral-800 my-4" />

          {/* โซนล่าง: ช่อง 1 (โต๊ะ 1) | ช่อง 3 (โต๊ะ 3) / ช่อง 2 (โต๊ะ 2) | ช่อง 4 (โต๊ะ 4) */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 items-center">
            <div>{renderDiningTable(1, 4)}</div>
            <div>{renderDiningTable(3, 2)}</div>
            <div>{renderDiningTable(2, 4)}</div>
            <div>{renderDiningTable(4, 4)}</div>
          </div>

          {/* แถวล่างสุด (Bottom Wall): ทางเข้า (หน้าร้าน) */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-neutral-800 flex items-center justify-between gap-2">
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
