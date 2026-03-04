import { useBooking, useBookingDispatch } from "../context/BookingContext";
import { confirmBooking } from "../api/client";

const PLASTERBOARD_LABELS: Record<string, string> = {
  separate: "Separate Collection",
  mixed: "Mixed Load",
  bag_label: "Bag and Label",
};

function getPrice(state: ReturnType<typeof useBooking>) {
  const base = state.selectedSkip?.price ?? 0;
  const surcharge = state.plasterboard && state.plasterboardOption === "mixed" ? 30 : 0;
  const subtotal = base + surcharge;
  const vat = Math.round(subtotal * 0.2 * 100) / 100;
  return { base, surcharge, subtotal, vat, total: subtotal + vat };
}

export default function ReviewConfirm() {
  const state = useBooking();
  const dispatch = useBookingDispatch();

  const address = state.selectedAddress || state.manualAddress;
  const price = getPrice(state);

  const handleConfirm = async () => {
    if (state.isConfirming) return;
    dispatch({ type: "SET_CONFIRMING", isConfirming: true });
    dispatch({ type: "SET_CONFIRM_ERROR", error: null });
    try {
      const result = await confirmBooking({
        postcode: state.postcode,
        addressId: address?.id ?? "manual",
        heavyWaste: state.heavyWaste,
        plasterboard: state.plasterboard,
        plasterboardOption: state.plasterboard ? state.plasterboardOption : null,
        skipSize: state.selectedSkip!.size,
        price: price.total,
      });
      dispatch({ type: "SET_BOOKING_ID", bookingId: result.bookingId });
    } catch (e: unknown) {
      dispatch({
        type: "SET_CONFIRM_ERROR",
        error: e instanceof Error ? e.message : "Booking failed. Please try again.",
      });
      dispatch({ type: "SET_CONFIRMING", isConfirming: false });
    }
  };

  if (state.bookingId) {
    return (
      <div data-testid="booking-success" className="text-center py-8 sm:py-12 px-2 min-w-0">
        <div className="mx-auto mb-4 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-green-100">
          <svg className="h-7 w-7 sm:h-8 sm:w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Booking Confirmed!</h2>
        <p className="mt-2 text-sm sm:text-base text-gray-600">Your booking reference is:</p>
        <p data-testid="booking-id" className="mt-1 text-lg sm:text-xl font-bold text-green-700 break-all">{state.bookingId}</p>
        <p className="mt-4 text-sm text-gray-500">We'll send confirmation details to your address.</p>
        <button
          data-testid="new-booking-btn"
          onClick={() => dispatch({ type: "RESET" })}
          className="mt-6 w-full sm:w-auto min-h-[44px] rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
        >
          Make Another Booking
        </button>
      </div>
    );
  }

  return (
    <div data-testid="step-review" className="min-w-0">
      <h2 className="mb-1 text-xl sm:text-2xl font-bold text-gray-900">Review Your Booking</h2>
      <p className="mb-4 sm:mb-6 text-sm text-gray-500">Check the details below before confirming.</p>

      <div className="space-y-4">
        <SummaryRow label="Postcode" value={state.postcode} testId="review-postcode" />
        <SummaryRow
          label="Address"
          value={address ? `${address.line1}${address.line2 ? `, ${address.line2}` : ""}, ${address.city}` : "—"}
          testId="review-address"
        />
        <SummaryRow
          label="Waste Type"
          value={state.heavyWaste ? "Heavy Waste" : "General Waste"}
          testId="review-waste-type"
        />
        {state.plasterboard && (
          <SummaryRow
            label="Plasterboard"
            value={PLASTERBOARD_LABELS[state.plasterboardOption ?? ""] ?? "Yes"}
            testId="review-plasterboard"
          />
        )}
        <SummaryRow
          label="Skip Size"
          value={state.selectedSkip?.size ?? "—"}
          testId="review-skip-size"
        />

        <div data-testid="price-breakdown" className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4 min-w-0 overflow-hidden">
          <h3 className="mb-3 text-sm font-semibold text-gray-700">Price Breakdown</h3>
          <div className="space-y-2 text-sm min-w-0">
            <div className="flex justify-between gap-2">
              <span className="text-gray-600 min-w-0 truncate">Skip hire ({state.selectedSkip?.size})</span>
              <span data-testid="price-base" className="font-medium shrink-0">£{price.base.toFixed(2)}</span>
            </div>
            {price.surcharge > 0 && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-600 min-w-0 truncate">Plasterboard surcharge (Mixed Load)</span>
                <span data-testid="price-surcharge" className="font-medium shrink-0">£{price.surcharge.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between gap-2 border-t border-gray-200 pt-2">
              <span className="text-gray-600 min-w-0">Subtotal</span>
              <span data-testid="price-subtotal" className="font-medium shrink-0">£{price.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-600 min-w-0">VAT (20%)</span>
              <span data-testid="price-vat" className="font-medium shrink-0">£{price.vat.toFixed(2)}</span>
            </div>
            <div className="flex justify-between gap-2 border-t border-gray-300 pt-2">
              <span className="font-bold text-gray-900 min-w-0">Total</span>
              <span data-testid="price-total" className="text-lg font-bold text-green-700 shrink-0">£{price.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {state.confirmError && (
        <div data-testid="confirm-error" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">{state.confirmError}</p>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-0">
        <button
          data-testid="back-btn"
          onClick={() => dispatch({ type: "SET_STEP", step: 3 })}
          className="min-h-[44px] rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          Back
        </button>
        <button
          data-testid="confirm-btn"
          onClick={handleConfirm}
          disabled={state.isConfirming}
          className="min-h-[44px] w-full sm:w-auto rounded-lg bg-green-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state.isConfirming ? "Confirming..." : "Confirm Booking"}
        </button>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <div data-testid={testId} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-gray-200 bg-white px-3 py-3 sm:px-4 min-w-0">
      <span className="text-sm text-gray-500 shrink-0">{label}</span>
      <span className="text-sm font-medium text-gray-900 break-words text-right sm:text-left">{value}</span>
    </div>
  );
}
