export interface WheelSegment {
  id: string;
  label: string;
  shortLabel: string;
  weight: number;
  type: "discount" | "gift" | "retry" | "none";
  codePrefix?: string;
  fillColor: string;
  textColor: string;
}

export const WHEEL_SEGMENTS: WheelSegment[] = [
  {
    id: "discount-10",
    label: "خصم 10%",
    shortLabel: "خصم 10%",
    weight: 30,
    type: "discount",
    codePrefix: "KORO10",
    fillColor: "#5B2C6F",
    textColor: "#FAF7F2",
  },
  {
    id: "discount-15",
    label: "خصم 15%",
    shortLabel: "خصم 15%",
    weight: 20,
    type: "discount",
    codePrefix: "KORO15",
    fillColor: "#FAF7F2",
    textColor: "#3B1D4A",
  },
  {
    id: "discount-20",
    label: "خصم 20%",
    shortLabel: "خصم 20%",
    weight: 12,
    type: "discount",
    codePrefix: "KORO20",
    fillColor: "#3B1D4A",
    textColor: "#F6E7C1",
  },
  {
    id: "discount-30",
    label: "خصم 30%",
    shortLabel: "خصم 30%",
    weight: 5,
    type: "discount",
    codePrefix: "KORO30",
    fillColor: "#C9A24D",
    textColor: "#2D2430",
  },
  {
    id: "free-gift",
    label: "هدية مجانية 🎁",
    shortLabel: "هدية مجانية 🎁",
    weight: 8,
    type: "gift",
    codePrefix: "KOROGIFT",
    fillColor: "#6F3A87",
    textColor: "#FFFFFF",
  },
  {
    id: "try-again",
    label: "حاولي تاني 🔄",
    shortLabel: "حاولي تاني 🔄",
    weight: 12,
    type: "retry",
    fillColor: "#F3ECE1",
    textColor: "#5B2C6F",
  },
  {
    id: "better-luck",
    label: "حظ أوفر المرة الجاية 💛",
    shortLabel: "حظ أوفر 💛",
    weight: 13,
    type: "none",
    fillColor: "#4A235A",
    textColor: "#FAF7F2",
  },
];

export function pickWeightedSegment(excludeRetry = false): {
  segment: WheelSegment;
  index: number;
} {
  const pool = WHEEL_SEGMENTS.map((segment, index) => ({ segment, index })).filter(
    ({ segment }) => (excludeRetry ? segment.type !== "retry" : true)
  );

  const totalWeight = pool.reduce((sum, item) => sum + item.segment.weight, 0);
  let random = Math.random() * totalWeight;

  for (const item of pool) {
    random -= item.segment.weight;
    if (random <= 0) {
      return item;
    }
  }

  return pool[0];
}

export function generateCouponCode(prefix: string): string {
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${num}`;
}
