# Kitchen Void for Served Items Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable all kitchen-authorized staff (`owner`, `manager`, `cashier`, `kitchen`) to void already-served (`status = 'served'`) items directly from `KitchenOrderCard` using the inline `VoidDialog`, with item-safe void reason codes and inline error feedback.

**Architecture:** The Postgres RPC `public.void_order_item` and `POST /api/orders/void` already accept `served` items on active orders and guard access via `public.can_kitchen()`, so no DB migration or API change is needed. We add an `ITEM_VOID_REASONS` list in `lib/voidReasons.ts` containing only the 6 reason codes accepted by `void_order_item`, update `KitchenScreen.voidOrderItem` to return `{ ok, error }` instead of swallowing API errors, and enable the `Trash2` void button + `VoidDialog` on served rows in `KitchenOrderCard` with a served indicator badge and inline error alert.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5, TailwindCSS 4, Lucide React, Vitest 5 (`node` environment, `lib/**/*.test.ts`).

## Global Constraints

- Follow `agent/rules/main.md`: no direct SQL mutation scripts on Supabase; preserve security boundaries (`POST /api/orders/void` remains the single server call).
- Keep `VOID_REASONS` (8 codes) intact in `lib/voidReasons.ts` so bill-level voiding (`VoidBillModal` / `void_completed_order`) is unaffected.
- Use `pnpm` only (`pnpm test:unit`, `pnpm tsc --noEmit`, `pnpm lint`).

---

### Task 1: Item-level Void Reasons (`ITEM_VOID_REASONS`)

**Files:**
- Modify: `lib/voidReasons.ts:16-26`
- Create: `lib/voidReasons.test.ts`

**Interfaces:**
- Produces:
  - `export const ITEM_VOID_REASONS: readonly VoidReason[]` in `lib/voidReasons.ts` (containing only `'wrong_key'`, `'customer_changed'`, `'cooking_error'`, `'too_slow'`, `'out_of_stock'`, `'other'`)

- [ ] **Step 1: Write the failing test**

Create `lib/voidReasons.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { ITEM_VOID_REASONS, VOID_REASONS, voidReasonLabel } from '@/lib/voidReasons';

describe('voidReasons', () => {
  it('ITEM_VOID_REASONS มีเฉพาะ 6 โค้ดที่ void_order_item รองรับ และไม่มีโค้ดระดับบิล', () => {
    const codes = ITEM_VOID_REASONS.map(r => r.code);
    expect(codes).toEqual([
      'wrong_key',
      'customer_changed',
      'cooking_error',
      'too_slow',
      'out_of_stock',
      'other',
    ]);
    expect(codes).not.toContain('wrong_bill');
    expect(codes).not.toContain('customer_cancel');
  });

  it('VOID_REASONS ยังมีครบ 8 โค้ดสำหรับ Void ทั้งบิล', () => {
    expect(VOID_REASONS).toHaveLength(8);
    expect(voidReasonLabel('wrong_bill')).toBe('คีย์ผิด / คิดเงินผิดโต๊ะ');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test:unit -- lib/voidReasons.test.ts`  
Expected: FAIL because `ITEM_VOID_REASONS` is not exported from `lib/voidReasons.ts`.

- [ ] **Step 3: Implement `ITEM_VOID_REASONS` in `lib/voidReasons.ts`**

Edit `lib/voidReasons.ts` to keep `VOID_REASONS` unchanged and export `ITEM_VOID_REASONS`:

```ts
const BILL_ONLY_VOID_CODES = new Set(['wrong_bill', 'customer_cancel']);

/** เหตุผลที่ RPC `void_order_item` (Void รายการ) รองรับ */
export const ITEM_VOID_REASONS: readonly VoidReason[] = VOID_REASONS.filter(
  r => !BILL_ONLY_VOID_CODES.has(r.code)
);
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test:unit -- lib/voidReasons.test.ts`  
Expected: PASS (2/2 tests passed).

- [ ] **Step 5: Commit**

```bash
git add lib/voidReasons.ts lib/voidReasons.test.ts
git commit -m "feat(void): export item-level void reason codes matching void_order_item"
```

---

### Task 2: Enable Served Item Voiding & Error Feedback in KDS

**Files:**
- Modify: `components/kitchen/KitchenScreen.tsx:107-134`
- Modify: `components/kitchen/KitchenOrderCard.tsx:1-120,215-260`

**Interfaces:**
- Consumes: `ITEM_VOID_REASONS` from `@/lib/voidReasons`
- Produces:
  - `export interface KitchenVoidResult { ok: boolean; error?: string }` (in `KitchenOrderCard.tsx` or `types.ts`)
  - `KitchenScreen.voidOrderItem(itemId, reasonCode, note, quantity): Promise<{ ok: boolean; error?: string }>`

- [ ] **Step 1: Update `voidOrderItem` return type in `components/kitchen/KitchenScreen.tsx`**

Edit lines 107–133 of `components/kitchen/KitchenScreen.tsx`:

```tsx
  const voidOrderItem = async (
    itemId: number,
    reasonCode: string,
    note: string | null,
    quantity: number
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/orders/void', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderItemId: itemId,
          voidQuantity: quantity,
          reasonCode,
          reasonNote: note,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error || 'ไม่สามารถ Void รายการได้' };
      }

      fetchKitchenItems(true);
      return { ok: true };
    } catch (err) {
      console.error('Error voiding item from kitchen:', err);
      return { ok: false, error: 'เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่' };
    }
  };
```

- [ ] **Step 2: Update `KitchenOrderCard.tsx` to allow voiding `served` items and show served badge + inline error**

Update `components/kitchen/KitchenOrderCard.tsx`:
1. Import `ITEM_VOID_REASONS` instead of `VOID_REASONS` from `@/lib/voidReasons`, and add `AlertCircle` from `lucide-react`.
2. Update `KitchenOrderCardProps.voidOrderItem` and `VoidDialogProps.onConfirm` to return `Promise<{ ok: boolean; error?: string }>`.
3. In `VoidDialog`:
   - Initialize `reasonCode` with `ITEM_VOID_REASONS[0].code`.
   - Track `errorMsg` state (`string | null`), clear on input changes and before submit, and set it if `!result.ok`.
   - Render `"เสิร์ฟแล้ว"` badge next to the item name when `item.status === 'served'`.
   - Render buttons using `ITEM_VOID_REASONS`.
   - Render `errorMsg` inline in a rose alert box above the buttons when present.
4. In the item row (`lines 215-259`):
   - When `isServed` is true, render both the `เสิร์ฟแล้ว` badge AND the `Trash2` void toggle button beside it.
   - Remove the `!isServed &&` guard from `{openVoidId === item.id && <VoidDialog ... />}`.

- [ ] **Step 3: Run full verification**

Run:
```powershell
pnpm test:unit; if ($LASTEXITCODE -eq 0) { pnpm tsc --noEmit }; if ($LASTEXITCODE -eq 0) { pnpm lint }
```
Expected: All unit tests pass, TypeScript exits with 0, ESLint exits with 0.

- [ ] **Step 4: Commit and push**

```bash
git add components/kitchen/KitchenScreen.tsx components/kitchen/KitchenOrderCard.tsx
git commit -m "feat(kitchen): allow voiding served items from kitchen order card"
git push origin main
```
