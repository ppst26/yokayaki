export function generatePromptPayQR(
  targetId: string,
  amount?: number | null,
  merchantName = 'YOKAYAKI',
): string {
  const cleanId = targetId.replace(/[^0-9]/g, '');
  const isMobile = cleanId.length === 10 && cleanId.startsWith('0');
  let target: string;
  let targetTag: string;

  if (isMobile) {
    target = '0066' + cleanId.substring(1);
    targetTag = '01';
  } else {
    target = cleanId;
    targetTag = '02';
  }
  const subField04 = `0016A000000677010111${targetTag}${target.length.toString().padStart(2, '0')}${target}`;
  const field29 = `29${subField04.length.toString().padStart(2, '0')}${subField04}`;
  const hasAmount = typeof amount === 'number' && Number.isFinite(amount) && amount > 0;
  const initiationMethod = hasAmount ? '010212' : '010211';
  const amtStr = hasAmount ? amount.toFixed(2) : '';
  const field54 = hasAmount ? `54${amtStr.length.toString().padStart(2, '0')}${amtStr}` : '';
  const merchant = merchantName.slice(0, 25);
  const field59 = `59${merchant.length.toString().padStart(2, '0')}${merchant}`;

  const raw = `000201${initiationMethod}${field29}5303764${field54}5802TH${field59}6304`;

  function crc16Hex(str: string): string {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        if (crc & 0x8000) crc = ((crc << 1) ^ 0x1021) & 0xffff;
        else crc = (crc << 1) & 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  return raw + crc16Hex(raw);
}
