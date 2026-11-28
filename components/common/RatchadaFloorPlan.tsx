"use client";

import React, { useMemo, useState } from 'react';
import {
  ChefHat,
  BellRing,
  LayoutGrid,
  MapPin,
  ShoppingBag,
  Receipt,
  Armchair,
  AlertCircle,
} from 'lucide-react';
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

type TableStatus = FloorTableItem['status'];

function getStatusVisuals(status: TableStatus, existsInDb = true) {
  if (!existsInDb) {
    return {
      isActive: false,
      cardClass:
        'border-2 border-dashed border-slate-200 dark:border-neutral-800 bg-slate-100/70 dark:bg-neutral-900/40 text-slate-400 dark:text-neutral-500',
      dotClass: 'bg-slate-300 dark:bg-neutral-600',
      ping: false,
      statusText: 'ยังไม่เพิ่มใน DB',
      statusShort: 'ยังไม่เปิด',
      statusTextClass: 'text-slate-400 dark:text-neutral-500',
      actionLabel: 'รอรัน SQL เพิ่มโต๊ะ',
      actionClass: 'text-slate-400 dark:text-neutral-500 font-normal',
      icon: <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />,
    };
  }
  if (status === 'checking_out') {
    return {
      isActive: true,
      cardClass:
        'bg-gradient-to-br from-red-600 via-rose-600 to-red-700 text-white shadow-xl shadow-red-600/40 animate-pulse ring-4 ring-red-400/50 border-transparent',
      dotClass: 'bg-white',
      ping: true,
      statusText: 'เรียกเช็คบิล',
      statusShort: 'เช็คบิล',
      statusTextClass: 'text-white',
      actionLabel: 'เช็คบิล / ชำระเงิน',
      actionClass: 'text-red-100 font-medium',
      icon: <BellRing className="w-4 h-4 text-white/90 animate-bounce shrink-0" />,
    };
  }
  if (status === 'occupied') {
    return {
      isActive: true,
      cardClass:
        'bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20 border-transparent',
      dotClass: 'bg-white',
      ping: false,
      statusText: 'มีลูกค้า',
      statusShort: 'มีลูกค้า',
      statusTextClass: 'text-white',
      actionLabel: 'จัดการออเดอร์',
      actionClass: 'text-amber-100 font-medium',
      icon: <Receipt className="w-4 h-4 text-white/90 shrink-0" />,
    };
  }
  return {
    isActive: false,
    cardClass:
      'app-card text-slate-900 dark:text-neutral-100 hover:border-slate-300 dark:hover:border-white/15',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
    ping: false,
    statusText: 'ว่าง',
    statusShort: 'ว่าง',
    statusTextClass: 'text-emerald-600 dark:text-emerald-400',
    actionLabel: 'เปิดออเดอร์ใหม่',
    actionClass: 'text-slate-500 dark:text-neutral-400 font-normal',
    icon: (
      <ShoppingBag className="w-4 h-4 text-slate-400 dark:text-neutral-400 group-hover:text-slate-600 dark:group-hover:text-neutral-200 transition-colors shrink-0" />
    ),
  };
}

export const RatchadaFloorPlan = <T extends FloorTableItem>({
  tables,
  onTableClick,
}: RatchadaFloorPlanProps<T>) => {
  const [viewMode, setViewMode] = useState<'plan' | 'grid'>('plan');

  const getTable = (num: number): T | undefined => tables.find(t => t.table_number === num);

  const missingTableNumbers = useMemo(() => {
    const existing = new Set(tables.map(t => t.table_number));
    return [...RATCHADA_DINING_TABLES, ...RATCHADA_BAR_TABLES].filter(n => !existing.has(n));
  }, [tables]);

  // การ์ดโต๊ะอาหารด้านล่าง (กระชับ ไม่กินความสูง) และโต๊ะ 5 ด้านบน (จัดกลางสวยไม่โล่ง)
  const renderDiningCard = (tableNumber: number, variant: 'compact' | 'tall' = 'compact') => {
    const table = getTable(tableNumber);
    const meta = getTableMeta(tableNumber, 'ratchada');
    const vis = getStatusVisuals(table?.status ?? 'vacant', Boolean(table));

    if (variant === 'tall') {
      return (
        <button
          type="button"
          onClick={() => table && onTableClick(table)}
          disabled={!table}
          title={`${meta.label} (${meta.capacityLabel}) - ${vis.statusText}`}
          className={`group relative w-full h-full p-3 sm:p-4 rounded-[22px] sm:rounded-[24px] transition-all duration-200 text-center flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-[0.98] outline-none focus:outline-none overflow-hidden disabled:cursor-not-allowed ${vis.cardClass}`}
        >
          <span
            className={`text-base sm:text-xl font-bold tracking-tight ${
              vis.isActive
                ? 'text-white'
                : table
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-neutral-500'
            }`}
          >
            {meta.label}
          </span>

          <span
            className={`text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full ${
              vis.isActive
                ? 'bg-black/20 text-white/90'
                : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400'
            }`}
          >
            {meta.capacityLabel}
          </span>

          <div className="flex items-center gap-1.5 pt-1">
            {vis.ping ? (
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
            ) : (
              <span className={`w-2 h-2 rounded-full shrink-0 ${vis.dotClass}`} />
            )}
            <span className={`text-xs sm:text-sm font-semibold ${vis.statusTextClass}`}>
              {vis.statusText}
            </span>
          </div>

          <div className="flex items-center gap-1.5 pt-2 opacity-90">
            {vis.icon}
            <span className={`text-[11px] sm:text-xs ${vis.actionClass}`}>{vis.actionLabel}</span>
          </div>
        </button>
      );
    }

    // โหมดกะทัดรัดสำหรับโต๊ะ 1-4 ด้านล่าง — ลดความสูงลง ไม่กินพื้นที่เกินไป
    return (
      <button
        type="button"
        onClick={() => table && onTableClick(table)}
        disabled={!table}
        title={`${meta.label} (${meta.capacityLabel}) - ${vis.statusText}`}
        className={`group relative w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl transition-all duration-200 text-left flex flex-col justify-center gap-1.5 cursor-pointer active:scale-[0.98] outline-none focus:outline-none overflow-hidden disabled:cursor-not-allowed ${vis.cardClass}`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`text-sm sm:text-base font-bold tracking-tight truncate ${
                vis.isActive
                  ? 'text-white'
                  : table
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-400 dark:text-neutral-500'
              }`}
            >
              {meta.label}
            </span>
            <span
              className={`text-[10px] sm:text-[11px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${
                vis.isActive
                  ? 'bg-black/20 text-white/90'
                  : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400'
              }`}
            >
              {meta.capacityLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {vis.ping ? (
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
            ) : (
              <span className={`w-2 h-2 rounded-full shrink-0 ${vis.dotClass}`} />
            )}
            <span className={`text-[11px] sm:text-xs font-semibold ${vis.statusTextClass}`}>
              {vis.statusShort}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className={`text-[11px] line-clamp-1 ${vis.actionClass}`}>{vis.actionLabel}</span>
          {vis.icon}
        </div>
      </button>
    );
  };

  // การ์ดบาร์แนวนอน — เพิ่มขนาดและความสูงให้กดง่ายบนจอสัมผัส
  const renderBarRowCard = (stoolNumber: number) => {
    const tableNumber = stoolNumber + 5;
    const table = getTable(tableNumber);
    const meta = getTableMeta(tableNumber, 'ratchada');
    const vis = getStatusVisuals(table?.status ?? 'vacant', Boolean(table));

    return (
      <button
        key={stoolNumber}
        type="button"
        onClick={() => table && onTableClick(table)}
        disabled={!table}
        title={`${meta.label} (1 ที่นั่ง) - ${vis.statusText}`}
        className={`group w-full min-h-[50px] sm:min-h-[56px] px-3 sm:px-4 py-2.5 rounded-2xl transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98] outline-none focus:outline-none disabled:cursor-not-allowed ${vis.cardClass}`}
      >
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span
            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 ${
              vis.isActive
                ? 'bg-black/20 text-white'
                : table
                ? 'bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-200'
                : 'bg-slate-200/70 dark:bg-neutral-800 text-slate-400 dark:text-neutral-500'
            }`}
          >
            {stoolNumber}
          </span>
          <span
            className={`text-sm sm:text-base font-bold tracking-tight truncate ${
              vis.isActive
                ? 'text-white'
                : table
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-neutral-500'
            }`}
          >
            {meta.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {vis.ping ? (
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
            </span>
          ) : (
            <span className={`w-2 h-2 rounded-full shrink-0 ${vis.dotClass}`} />
          )}
          <span className={`text-xs sm:text-sm font-semibold ${vis.statusTextClass}`}>
            {vis.statusShort}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-3">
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

      {/* แจ้งเตือนเฉพาะกรณีบางโต๊ะ (เช่น บาร์ 3-7) ยังไม่ถูกสร้างในฐานข้อมูล */}
      {missingTableNumbers.length > 0 && (
        <div className="px-3.5 py-2.5 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/80 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            โต๊ะที่ยังกดไม่ได้ ({missingTableNumbers.map(n => getTableMeta(n, 'ratchada').label).join(', ')})
            เกิดจากยังไม่มีแถวในตาราง <code className="font-bold">tables</code> ของ Supabase สาขา 2
          </span>
        </div>
      )}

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
           ผัง 2D Layout — บาร์ใหญ่กดง่าย + โต๊ะล่างกะทัดรัด
           ======================================================== */
        <div className="relative w-full rounded-[28px] border border-slate-200 dark:border-neutral-800 bg-slate-50/70 dark:bg-neutral-900/30 p-3 sm:p-5 shadow-xs space-y-3 sm:space-y-3.5">
          
          {/* แถวบนสุด (Top Wall): ครัว | ทางเข้าครัว | ตู้เย็น */}
          <div className="grid grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
            <div className="col-span-4 sm:col-span-3 pointer-events-none select-none rounded-2xl border-2 border-dashed border-red-300/80 dark:border-red-500/40 bg-red-50/60 dark:bg-red-950/20 py-2 px-2 flex items-center justify-center gap-1.5">
              <ChefHat className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 dark:text-red-400 shrink-0" />
              <span className="text-xs sm:text-sm font-bold tracking-wide text-red-600 dark:text-red-400">
                ครัว
              </span>
            </div>

            <div className="col-span-5 sm:col-span-6 pointer-events-none select-none rounded-2xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-white/60 dark:bg-neutral-900/40 py-2 px-2 flex items-center justify-center">
              <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-neutral-400 tracking-tight">
                ทางเข้าครัว
              </span>
            </div>

            <div className="col-span-3 pointer-events-none select-none rounded-2xl border border-slate-200 dark:border-neutral-800 bg-slate-100/80 dark:bg-neutral-900/60 text-slate-500 dark:text-neutral-400 py-2 px-2 flex items-center justify-center text-center text-xs sm:text-sm font-semibold">
              ตู้เย็น
            </div>
          </div>

          {/* โซนบน: เคาน์เตอร์บาร์ (ซ้าย) | BAR COUNTER + บาร์ 1-7 ขนาดใหญ่กดง่าย (กลาง) | โต๊ะ 5 (ขวา) */}
          <div className="grid grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
            {/* เคาน์เตอร์บาร์ซ้าย */}
            <div className="col-span-3 pointer-events-none select-none rounded-[22px] sm:rounded-[24px] border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-slate-100/70 dark:bg-neutral-800/40 p-2 sm:p-3 flex flex-col items-center justify-center gap-1.5">
              <Armchair className="w-5 h-5 text-slate-400 dark:text-neutral-500" />
              <span className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-neutral-300 text-center leading-snug">
                เคาน์เตอร์บาร์
                <br />
                (7 ที่นั่ง)
              </span>
            </div>

            {/* กลาง: BAR COUNTER + การ์ดบาร์ 1 ถึง 7 (ใหญ่ขึ้น กดง่าย) */}
            <div className="col-span-5 sm:col-span-6 flex items-stretch gap-1.5 sm:gap-2.5">
              <div className="w-5 sm:w-7 self-stretch rounded-xl border-2 border-dashed border-slate-300/80 dark:border-neutral-700/80 bg-slate-100/70 dark:bg-neutral-800/40 flex items-center justify-center pointer-events-none select-none shrink-0">
                <span className="text-[8px] sm:text-[10px] font-bold text-slate-400 dark:text-neutral-500 -rotate-90 whitespace-nowrap tracking-wider">
                  BAR COUNTER
                </span>
              </div>

              <div className="flex-1 grid grid-rows-7 gap-2 sm:gap-2.5 min-w-0">
                {[1, 2, 3, 4, 5, 6, 7].map(stoolNum => renderBarRowCard(stoolNum))}
              </div>
            </div>

            {/* ขวา: โต๊ะ 5 เต็มพื้นที่ช่อง */}
            <div className="col-span-4 sm:col-span-3 flex">
              {renderDiningCard(5, 'tall')}
            </div>
          </div>

          {/* เส้นแบ่งโซนบาร์และโซนโต๊ะด้านล่าง */}
          <div className="border-t border-dashed border-slate-200 dark:border-neutral-800" />

          {/* โซนล่าง: 2x2 กะทัดรัด (โต๊ะ 1 | โต๊ะ 3 / โต๊ะ 2 | โต๊ะ 4) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 items-stretch">
            {renderDiningCard(1, 'compact')}
            {renderDiningCard(3, 'compact')}
            {renderDiningCard(2, 'compact')}
            {renderDiningCard(4, 'compact')}
          </div>

          {/* แถวล่างสุด: ทางเข้า (หน้าร้าน) */}
          <div className="pt-1.5 border-t border-slate-200 dark:border-neutral-800 flex items-center justify-between gap-2">
            <div className="w-14 sm:w-24 h-5 rounded-lg border border-dashed border-slate-300 dark:border-neutral-700 bg-slate-100/60 dark:bg-neutral-800/40" />
            <div className="flex flex-col items-center justify-center">
              <span className="text-red-500 text-xs font-black leading-none">▲</span>
              <span className="text-xs sm:text-sm font-bold text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                ทางเข้า (หน้าร้าน)
              </span>
            </div>
            <div className="w-14 sm:w-24 h-5 rounded-lg border border-dashed border-slate-300 dark:border-neutral-700 bg-slate-100/60 dark:bg-neutral-800/40" />
          </div>

        </div>
      )}
    </div>
  );
};
