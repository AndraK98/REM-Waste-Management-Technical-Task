export interface Skip {
  size: string;
  price: number;
  disabled: boolean;
}

const BASE_SKIPS: Omit<Skip, "disabled">[] = [
  { size: "2-yard", price: 80 },
  { size: "4-yard", price: 120 },
  { size: "6-yard", price: 160 },
  { size: "8-yard", price: 200 },
  { size: "10-yard", price: 240 },
  { size: "12-yard", price: 260 },
  { size: "14-yard", price: 300 },
  { size: "16-yard", price: 340 },
];

export function getSkips(heavyWaste: boolean): Skip[] {
  return BASE_SKIPS.map((skip) => {
    let disabled = false;
    if (heavyWaste) {
      if (skip.size === "2-yard" || skip.size === "14-yard" || skip.size === "16-yard") {
        disabled = true;
      }
    }
    return { ...skip, disabled };
  });
}

export const PLASTERBOARD_OPTIONS = [
  { id: "separate", label: "Separate Collection" },
  { id: "mixed", label: "Mixed Load", surcharge: 30 },
  { id: "bag_label", label: "Bag and Label" },
] as const;
