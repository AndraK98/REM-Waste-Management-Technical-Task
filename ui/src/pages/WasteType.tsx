import { useBooking, useBookingDispatch } from "../context/BookingContext";
import { submitWasteTypes } from "../api/client";
import { useState } from "react";
import type { PlasterboardOption } from "../types";

const PLASTERBOARD_OPTIONS: { id: PlasterboardOption; label: string; note?: string }[] = [
  { id: "separate", label: "Separate Collection" },
  { id: "mixed", label: "Mixed Load", note: "+£30 surcharge" },
  { id: "bag_label", label: "Bag and Label" },
];

export default function WasteType() {
  const state = useBooking();
  const dispatch = useBookingDispatch();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canProceed =
    !state.plasterboard || (state.plasterboard && state.plasterboardOption !== null);

  const handleNext = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await submitWasteTypes({
        heavyWaste: state.heavyWaste,
        plasterboard: state.plasterboard,
        plasterboardOption: state.plasterboard ? state.plasterboardOption : null,
      });
      dispatch({ type: "SET_STEP", step: 3 });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to submit waste type");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="step-waste-type" className="min-w-0">
      <h2 className="mb-1 text-xl sm:text-2xl font-bold text-gray-900">Waste Type</h2>
      <p className="mb-4 sm:mb-6 text-sm text-gray-500">Tell us about the type of waste you need to dispose of.</p>

      <div className="space-y-4">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-gray-700">Type of Waste</legend>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-3">
            <button
              data-testid="waste-general"
              onClick={() => dispatch({ type: "SET_HEAVY_WASTE", heavyWaste: false })}
              className={`flex-1 min-h-[72px] rounded-lg border-2 px-4 py-4 text-center text-sm font-medium transition ${
                !state.heavyWaste
                  ? "border-green-500 bg-green-50 text-green-800"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              <span className="block mb-1 text-2xl">🗑️</span>
              General Waste
            </button>
            <button
              data-testid="waste-heavy"
              onClick={() => dispatch({ type: "SET_HEAVY_WASTE", heavyWaste: true })}
              className={`flex-1 min-h-[72px] rounded-lg border-2 px-4 py-4 text-center text-sm font-medium transition ${
                state.heavyWaste
                  ? "border-green-500 bg-green-50 text-green-800"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              <span className="block mb-1 text-2xl">🪨</span>
              Heavy Waste
            </button>
          </div>
        </fieldset>

        <fieldset>
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 min-h-[52px]">
            <input
              data-testid="plasterboard-checkbox"
              type="checkbox"
              id="plasterboard"
              checked={state.plasterboard}
              onChange={(e) => dispatch({ type: "SET_PLASTERBOARD", plasterboard: e.target.checked })}
              className="h-5 w-5 min-w-[20px] rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <label htmlFor="plasterboard" className="text-sm font-medium text-gray-700 cursor-pointer flex-1">
              Contains Plasterboard?
            </label>
          </div>
        </fieldset>

        {state.plasterboard && (
          <fieldset data-testid="plasterboard-options">
            <legend className="mb-3 text-sm font-semibold text-gray-700">Plasterboard Handling</legend>
            <div className="space-y-2">
              {PLASTERBOARD_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  data-testid={`plasterboard-option-${opt.id}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 min-h-[52px] transition ${
                    state.plasterboardOption === opt.id
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="plasterboardOption"
                    value={opt.id}
                    checked={state.plasterboardOption === opt.id}
                    onChange={() => dispatch({ type: "SET_PLASTERBOARD_OPTION", option: opt.id })}
                    className="h-4 w-4 min-w-[16px] border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm font-medium text-gray-700 flex-1 min-w-0">{opt.label}</span>
                  {opt.note && (
                    <span className="shrink-0 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                      {opt.note}
                    </span>
                  )}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {error && (
        <div data-testid="waste-type-error" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-0">
        <button
          data-testid="back-btn"
          onClick={() => dispatch({ type: "SET_STEP", step: 1 })}
          className="min-h-[44px] rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          Back
        </button>
        <button
          data-testid="next-btn"
          onClick={handleNext}
          disabled={!canProceed || submitting}
          className="min-h-[44px] w-full sm:w-auto rounded-lg bg-green-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Continue"}
        </button>
      </div>
    </div>
  );
}
