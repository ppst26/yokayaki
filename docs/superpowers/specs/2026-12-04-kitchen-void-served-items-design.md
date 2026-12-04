# Kitchen Void for Served Items

**Date:** 2026-12-04  
**Status:** Approved (Approach A — pending spec review)  
**Scope:** Kitchen Display System (`KitchenScreen`, `KitchenOrderCard`) + `lib/voidReasons.ts`

---

## Problem

On the kitchen display (`KitchenScreen` / `KitchenOrderCard`), items marked as `served` remain visible on the active table ticket with a **“เสิร์ฟแล้ว”** badge (per `2026-09-14-kitchen-served-badge-and-print-design.md`), but the void button (`Trash2`) and inline `VoidDialog` are hidden once `item.status === 'served'`.  

Meanwhile, the backend RPC `public.void_order_item`, the API route `POST /api/orders/void`, and the POS order screen (`CartPanel`) already support voiding `served` items on active orders. Kitchen and front-of-house staff viewing the KDS should also be able to void served items directly from the kitchen ticket when mistakes or customer changes happen after serving.

---

## Goals

1. Allow every role with Kitchen access (`owner`, `manager`, `cashier`, `kitchen`) to void `served` items directly from `KitchenOrderCard`, matching `public.can_kitchen()` in `void_order_item`.
2. Reuse the existing inline `VoidDialog` UX (partial void quantity, reason selection, optional custom note) consistently across both `pending` and `served` items.
3. Clearly indicate inside `VoidDialog` when the target item has already been served (`"เสิร์ฟแล้ว"`), and surface API errors inline inside `VoidDialog` instead of failing silently in `console.error`.
4. Filter kitchen `VoidDialog` reason buttons to the 6 item-level reason codes accepted by `public.void_order_item`, preventing false `409` failures from bill-level codes (`wrong_bill`, `customer_cancel`).

---

## Non-goals

- Modifying database migrations, `public.void_order_item`, or `/api/orders/void` authorization/semantics.
- Allowing voiding items on already `completed` / `voided` orders from KDS (handled by `SalesHistory` / `VoidBillModal`).
- Changing POS `CartPanel` / `VoidItemModal` behavior outside Kitchen.

---

## Architecture & Data Flow

No database or API changes are required:

1. **Kitchen Screen (`components/kitchen/KitchenScreen.tsx`):**
   - `fetchKitchenItems` already loads active-order `order_items` where `status IN ('pending', 'served')`.
   - Update `voidOrderItem` return type from `Promise<boolean>` to `Promise<{ ok: boolean; error?: string }>` so error messages from `POST /api/orders/void` (e.g., `409 ไม่สามารถ Void รายการได้` if the order was already checked out, or validation errors) propagate cleanly to `VoidDialog`.
   - On `ok: true`, trigger `fetchKitchenItems(true)` (existing behavior). When the last remaining non-voided item of an order is voided, `void_order_item` sets `orders.status = 'voided'` and `tables.status = 'vacant'`, so the subsequent silent refetch removes the voided item (or entire table card) from the kitchen view.

2. **Void Reasons (`lib/voidReasons.ts`):**
   - Keep `VOID_REASONS` (8 codes) intact for bill-level voiding (`void_completed_order`).
   - Add `ITEM_VOID_REASONS` containing the 6 codes supported by `public.void_order_item` (`wrong_key`, `customer_changed`, `cooking_error`, `too_slow`, `out_of_stock`, `other`).

3. **Kitchen Order Card (`components/kitchen/KitchenOrderCard.tsx`):**
   - For `isServed === true` rows:
     - Keep the **`เสิร์ฟแล้ว`** badge.
     - Show the `Trash2` void toggle button beside the badge (with `aria-label` / `title="Void รายการนี้"`), keeping the serve `✓` button hidden.
   - Remove the `!isServed &&` guard around `<VoidDialog />` so clicking void on a served item opens the inline `VoidDialog`.
   - Inside `VoidDialog`:
     - Show a compact `"เสิร์ฟแล้ว"` badge next to the item name when `item.status === 'served'`.
     - Render buttons from `ITEM_VOID_REASONS` instead of `VOID_REASONS`.
     - Display any returned `error` message inline above the action buttons, and clear the error when switching reason/quantity or retrying.

---

## UI Sketch (Served Row)

```text
[ ข้าวหน้าหมูย่าง ]   ×1 จาน   [ ✓ เสิร์ฟแล้ว ]  [ 🗑 ]
  └─ (when opened) VoidDialog:
       🗑 Void: ข้าวหน้าหมูย่าง  [เสิร์ฟแล้ว]
       เหตุผล: [คีย์ออเดอร์ผิด ↩] [ลูกค้าเปลี่ยนใจ] ...
       (inline error alert if failed)
       [ ยกเลิก ]  [ Void ]
```

---

## Edge Cases & Error Handling

- **Bill closed concurrently:** If cashier checks out the table right before kitchen clicks Void, `POST /api/orders/void` returns `409` (or RPC error). `VoidDialog` displays the error inline and stays open until dismissed/cancelled, and kitchen realtime/refetch updates the ticket list.
- **Partial void on served item (`qty < item.quantity`):** `void_order_item` reduces `order_items.quantity` by `qty` and leaves the remaining quantity as `served`. `fetchKitchenItems(true)` updates the card quantity.
- **Last active item on ticket voided:** `void_order_item` marks the parent order `voided` and resets table status to `vacant`; `fetchKitchenItems(true)` removes the ticket from KDS.
- **Invalid/empty `other` note:** Submit button remains disabled when `reasonCode === 'other'` and trimmed note is empty (existing validation in `VoidDialog` and `voidOrderBodySchema`).

---

## Testing & Verification

- **Unit tests (`vitest`):**
  - Verify `ITEM_VOID_REASONS` contains the exact 6 item-void codes matching `void_order_item` and excludes bill-only codes (`wrong_bill`, `customer_cancel`).
  - Test `KitchenOrderCard` rendering/interaction logic (or pure helper / component unit test if DOM test setup exists; verify Vitest environment first).
- **Type check (`pnpm tsc --noEmit`)** and **`pnpm lint`** must pass with zero errors.
