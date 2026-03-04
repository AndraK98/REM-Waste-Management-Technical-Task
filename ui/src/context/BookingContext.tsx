import { createContext, useContext, useReducer, type ReactNode, type Dispatch } from "react";
import type { BookingState, BookingAction } from "../types";

const initialState: BookingState = {
  step: 1,
  postcode: "",
  addresses: [],
  selectedAddress: null,
  manualAddress: null,
  heavyWaste: false,
  plasterboard: false,
  plasterboardOption: null,
  skips: [],
  selectedSkip: null,
  bookingId: null,
  isConfirming: false,
  confirmError: null,
};

function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.step };
    case "SET_POSTCODE":
      return {
        ...state,
        postcode: action.postcode,
        addresses: [],
        selectedAddress: null,
        manualAddress: null,
      };
    case "SET_ADDRESSES":
      return { ...state, addresses: action.addresses };
    case "SELECT_ADDRESS":
      return { ...state, selectedAddress: action.address, manualAddress: null };
    case "SET_MANUAL_ADDRESS":
      return { ...state, manualAddress: action.address, selectedAddress: null };
    case "SET_HEAVY_WASTE":
      return { ...state, heavyWaste: action.heavyWaste, selectedSkip: null, skips: [] };
    case "SET_PLASTERBOARD":
      return {
        ...state,
        plasterboard: action.plasterboard,
        plasterboardOption: action.plasterboard ? state.plasterboardOption : null,
      };
    case "SET_PLASTERBOARD_OPTION":
      return { ...state, plasterboardOption: action.option };
    case "SET_SKIPS":
      return { ...state, skips: action.skips };
    case "SELECT_SKIP":
      return { ...state, selectedSkip: action.skip };
    case "SET_CONFIRMING":
      return { ...state, isConfirming: action.isConfirming };
    case "SET_CONFIRM_ERROR":
      return { ...state, confirmError: action.error };
    case "SET_BOOKING_ID":
      return { ...state, bookingId: action.bookingId, isConfirming: false };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

const BookingContext = createContext<BookingState>(initialState);
const BookingDispatchContext = createContext<Dispatch<BookingAction>>(() => {});

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bookingReducer, initialState);
  return (
    <BookingContext.Provider value={state}>
      <BookingDispatchContext.Provider value={dispatch}>
        {children}
      </BookingDispatchContext.Provider>
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}

export function useBookingDispatch() {
  return useContext(BookingDispatchContext);
}
