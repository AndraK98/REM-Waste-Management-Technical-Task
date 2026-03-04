export interface Address {
  id: string;
  line1: string;
  line2?: string;
  city: string;
  county?: string;
  postcode: string;
}

export interface Skip {
  size: string;
  price: number;
  disabled: boolean;
}

export type PlasterboardOption = "separate" | "mixed" | "bag_label";

export interface BookingState {
  step: 1 | 2 | 3 | 4;
  postcode: string;
  addresses: Address[];
  selectedAddress: Address | null;
  manualAddress: Address | null;
  heavyWaste: boolean;
  plasterboard: boolean;
  plasterboardOption: PlasterboardOption | null;
  skips: Skip[];
  selectedSkip: Skip | null;
  bookingId: string | null;
  isConfirming: boolean;
  confirmError: string | null;
}

export type BookingAction =
  | { type: "SET_STEP"; step: BookingState["step"] }
  | { type: "SET_POSTCODE"; postcode: string }
  | { type: "SET_ADDRESSES"; addresses: Address[] }
  | { type: "SELECT_ADDRESS"; address: Address }
  | { type: "SET_MANUAL_ADDRESS"; address: Address }
  | { type: "SET_HEAVY_WASTE"; heavyWaste: boolean }
  | { type: "SET_PLASTERBOARD"; plasterboard: boolean }
  | { type: "SET_PLASTERBOARD_OPTION"; option: PlasterboardOption | null }
  | { type: "SET_SKIPS"; skips: Skip[] }
  | { type: "SELECT_SKIP"; skip: Skip }
  | { type: "SET_CONFIRMING"; isConfirming: boolean }
  | { type: "SET_CONFIRM_ERROR"; error: string | null }
  | { type: "SET_BOOKING_ID"; bookingId: string }
  | { type: "RESET" };
