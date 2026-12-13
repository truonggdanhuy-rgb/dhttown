export interface GiftCodeReward {
  code: string;
  label: string;
  coins?: number;
  exp?: number;
  allOresBonus?: number;
  reusable?: boolean;
}

export const GIFT_CODES: GiftCodeReward[] = [
  {
    code: 'DHTTOWN',
    label: 'Quà chào mừng DHT Town',
    coins: 500,
    exp: 10,
  },
  {
    code: 'XOMCUI',
    label: 'Quà Thị Trấn',
    coins: 300,
    exp: 5,
  },
  {
    code: 'TANTHU',
    label: 'Quà Tân Thủ',
    coins: 1000,
  },
  {
    code: 'HUYHUY03',
    label: 'Quà đặc biệt huyhuy03',
    coins: 50000,
    allOresBonus: 200,
    reusable: true,
  },
];

export function normalizeGiftCode(input: string): string {
  return input.trim().toUpperCase();
}

export function findGiftCode(input: string): GiftCodeReward | undefined {
  const normalized = normalizeGiftCode(input);
  if (!normalized) return undefined;
  return GIFT_CODES.find((entry) => entry.code === normalized);
}
