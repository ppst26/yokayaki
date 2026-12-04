import { describe, expect, it } from 'vitest';
import { generatePromptPayQR } from '@/lib/promptPay';

describe('generatePromptPayQR', () => {
  it('แปลงเบอร์ 10 หลักขึ้นต้น 0 เป็น 0066… พร้อม tag 01 (Mobile Number) และมี CRC คงที่', () => {
    const payload = generatePromptPayQR('0812345678', 100);
    expect(payload).toBe(
      '00020101021229370016A0000006770101110113006681234567853037645406100.005802TH5908YOKAYAKI630446EA'
    );
    expect(payload.slice(-4)).toMatch(/^[0-9A-F]{4}$/);
    expect(payload).toContain('01130066812345678');
  });

  it('เลข 13 หลักไม่ใส่ 0066', () => {
    const payload = generatePromptPayQR('1234567890123', 12.5);
    expect(payload).toBe(
      '00020101021229370016A000000677010111021312345678901235303764540512.505802TH5908YOKAYAKI6304B94F'
    );
    expect(payload.includes('0066')).toBe(false);
  });

  it('มี currency THB และ country TH', () => {
    const payload = generatePromptPayQR('0812345678', 1);
    expect(payload).toContain('5303764');
    expect(payload).toContain('5802TH');
    expect(payload).toContain('5908YOKAYAKI');
  });

  it('ไม่ระบุยอดเงิน (หรือยอด <= 0) ใช้ tag 010211 และไม่ใส่ tag 54 เพื่อให้ลูกค้ากรอกยอดเอง', () => {
    const payloadUndefined = generatePromptPayQR('0812345678');
    const payloadZero = generatePromptPayQR('0812345678', 0);
    expect(payloadUndefined).toBe(payloadZero);
    expect(payloadUndefined.startsWith('000201010211')).toBe(true);
    expect(payloadUndefined).not.toContain('530376454');
    expect(payloadUndefined).toContain('53037645802TH');
    expect(payloadUndefined.slice(-4)).toMatch(/^[0-9A-F]{4}$/);
  });
});
