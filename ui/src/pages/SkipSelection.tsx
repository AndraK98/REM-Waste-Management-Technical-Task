import { useEffect, useState } from "react";
import { useBooking, useBookingDispatch } from "../context/BookingContext";
import { fetchSkips } from "../api/client";
import LoadingSpinner from "../components/LoadingSpinner";
import type { Skip } from "../types";

const SIZE_ICONS: Record<string, string> = {
  "2-yard": "🪣",
  "4-yard": "📦",
  "6-yard": "🚛",
  "8-yard": "🏗️",
  "10-yard": "🏗️",
  "12-yard": "🚧",
  "14-yard": "🚧",
  "16-yard": "🏭",
};

export default function SkipSelection() {
  const state = useBooking();
  const dispatch = useBookingDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchSkips(state.postcode, state.heavyWaste);
        if (!cancelled) {
          dispatch({ type: "SET_SKIPS", skips: data.skips });
        }
      } catch (e: unknown) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load skip options");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [state.postcode, state.heavyWaste, dispatch]);

  const handleSelect = (skip: Skip) => {
    if (skip.disabled) return;
    dispatch({ type: "SELECT_SKIP", skip });
  };

  if (loading) return <LoadingSpinner message="Loading skip options..." />;

  return (
    <div data-testid="step-skip-selection" className="min-w-0">
      <h2 className="mb-1 text-xl sm:text-2xl font-bold text-gray-900">Choose Your Skip</h2>
      <p className="mb-4 sm:mb-6 text-sm text-gray-500">
        Select the skip size that suits your project. Prices include delivery and collection.
      </p>

      {error && (
        <div data-testid="skips-error" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{error}</p>
          <button
            data-testid="skips-retry-btn"
            onClick={() => { setError(null); setLoading(true); }}
            className="mt-2 text-sm font-semibold text-red-700 underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:gap-3 sm:grid-cols-3 lg:grid-cols-4 min-w-0" data-testid="skips-grid">
        {state.skips.map((skip) => (
          <button
            key={skip.size}
            data-testid={`skip-option-${skip.size}`}
            onClick={() => handleSelect(skip)}
            disabled={skip.disabled}
            aria-disabled={skip.disabled}
            title={skip.disabled ? "Not available for heavy waste" : `Select ${skip.size} skip`}
            className={`relative rounded-lg sm:rounded-xl border-2 p-3 sm:p-4 text-center transition min-h-[88px] sm:min-h-[100px] min-w-0 ${
              skip.disabled
                ? "cursor-not-allowed border-gray-200 bg-gray-100 opacity-60"
                : state.selectedSkip?.size === skip.size
                  ? "border-green-500 bg-green-50 shadow-md"
                  : "border-gray-200 bg-white hover:border-green-300 hover:shadow-sm"
            }`}
          >
            {skip.disabled && (
              <span
                data-testid={`skip-disabled-badge-${skip.size}`}
                className="absolute right-1 top-1 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600"
              >
                N/A
              </span>
            )}
            <div className="text-xl sm:text-2xl">{SIZE_ICONS[skip.size] ?? "📦"}</div>
            <div className="mt-1 sm:mt-2 text-xs sm:text-sm font-bold text-gray-800 truncate">{skip.size}</div>
            <div className="mt-0.5 sm:mt-1 text-base sm:text-lg font-bold text-green-700">£{skip.price}</div>
          </button>
        ))}
      </div>

      {state.selectedSkip && (
        <div data-testid="selected-skip-summary" className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-green-600">Selected</span>
          <p className="text-sm font-medium text-green-900">
            {state.selectedSkip.size} — £{state.selectedSkip.price}
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-0">
        <button
          data-testid="back-btn"
          onClick={() => dispatch({ type: "SET_STEP", step: 2 })}
          className="min-h-[44px] rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          Back
        </button>
        <button
          data-testid="next-btn"
          onClick={() => dispatch({ type: "SET_STEP", step: 4 })}
          disabled={!state.selectedSkip}
          className="min-h-[44px] w-full sm:w-auto rounded-lg bg-green-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
