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
