import { useState } from "react";
import { useBooking, useBookingDispatch } from "../context/BookingContext";
import { lookupPostcode } from "../api/client";
import LoadingSpinner from "../components/LoadingSpinner";
import type { Address } from "../types";

const UK_POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

export default function PostcodeLookup() {
  const state = useBooking();
  const dispatch = useBookingDispatch();
  const [input, setInput] = useState(state.postcode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [looked, setLooked] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [manual, setManual] = useState({ line1: "", line2: "", city: "", county: "" });
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleLookup = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setValidationError("Please enter a postcode");
      return;
    }
    if (!UK_POSTCODE_RE.test(trimmed)) {
      setValidationError("Please enter a valid UK postcode (e.g. SW1A 1AA)");
      return;
    }
    setValidationError(null);
    setError(null);
    setLoading(true);
    setLooked(false);
    try {
      const data = await lookupPostcode(trimmed);
      dispatch({ type: "SET_POSTCODE", postcode: trimmed });
      dispatch({ type: "SET_ADDRESSES", addresses: data.addresses });
      setLooked(true);
      if (data.addresses.length === 0) setShowManual(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lookup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (addr: Address) => {
    dispatch({ type: "SELECT_ADDRESS", address: addr });
  };

  const handleManualSubmit = () => {
    if (!manual.line1.trim() || !manual.city.trim()) return;
    const addr: Address = {
      id: "manual",
      line1: manual.line1.trim(),
      line2: manual.line2.trim() || undefined,
      city: manual.city.trim(),
      county: manual.county.trim() || undefined,
      postcode: input.trim(),
    };
    dispatch({ type: "SET_MANUAL_ADDRESS", address: addr });
  };

  const chosenAddress = state.selectedAddress || state.manualAddress;
  const canProceed = !!chosenAddress;

  return (
    <div data-testid="step-postcode" className="min-w-0">
      <h2 className="mb-1 text-xl sm:text-2xl font-bold text-gray-900">Enter Your Postcode</h2>
      <p className="mb-4 sm:mb-6 text-sm text-gray-500">We'll find addresses in your area to arrange skip delivery.</p>

      <div className="flex flex-col gap-2 sm:flex-row sm:gap-2">
        <input
          data-testid="postcode-input"
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setValidationError(null);
          }}
          onKeyDown={(e) => e.key === "Enter" && handleLookup()}
          placeholder="e.g. SW1A 1AA"
          aria-label="UK Postcode"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-base sm:text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-200"
        />
        <button
          data-testid="lookup-btn"
          onClick={handleLookup}
          disabled={loading}
          className="w-full sm:w-auto shrink-0 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50 min-h-[44px]"
        >
          {loading ? "Searching..." : "Find Address"}
        </button>
      </div>
      {validationError && (
        <p data-testid="validation-error" className="mt-2 text-sm text-red-600">{validationError}</p>
      )}

      {loading && <LoadingSpinner message="Looking up addresses..." />}

      {error && (
        <div data-testid="lookup-error" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{error}</p>
          <button
            data-testid="retry-btn"
            onClick={handleLookup}
            className="mt-2 text-sm font-semibold text-red-700 underline hover:text-red-900"
          >
            Try Again
          </button>
        </div>
      )}

      {looked && !loading && !error && state.addresses.length > 0 && (
        <div data-testid="address-list" className="mt-4">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {state.addresses.length} address{state.addresses.length !== 1 ? "es" : ""} found
          </label>
          <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-gray-200 p-1 min-w-0">
            {state.addresses.map((addr) => (
              <button
                key={addr.id}
                data-testid={`address-option-${addr.id}`}
                onClick={() => handleSelect(addr)}
                className={`w-full rounded-md px-3 py-3 sm:py-2 text-left text-sm min-h-[44px] transition ${
                  state.selectedAddress?.id === addr.id
                    ? "bg-green-50 font-medium text-green-800 ring-1 ring-green-300"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}
              </button>
            ))}
          </div>
          <button
            data-testid="manual-entry-toggle"
            onClick={() => setShowManual(!showManual)}
            className="mt-2 text-sm text-green-700 underline hover:text-green-900"
          >
            Enter address manually instead
          </button>
        </div>
      )}

      {looked && !loading && !error && state.addresses.length === 0 && (
        <div data-testid="empty-addresses" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-800">No addresses found for this postcode.</p>
          <p className="mt-1 text-sm text-amber-700">Please enter your address manually below.</p>
        </div>
      )}

      {showManual && (
        <div data-testid="manual-address-form" className="mt-4 space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h3 className="text-sm font-semibold text-gray-700">Manual Address Entry</h3>
          <input
            data-testid="manual-line1"
            placeholder="Address Line 1 *"
            value={manual.line1}
            onChange={(e) => setManual({ ...manual, line1: e.target.value })}
            aria-label="Address line 1"
            className="w-full min-w-0 rounded-md border border-gray-300 px-3 py-2.5 text-base sm:text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-200"
          />
          <input
            data-testid="manual-line2"
            placeholder="Address Line 2"
            value={manual.line2}
            onChange={(e) => setManual({ ...manual, line2: e.target.value })}
            aria-label="Address line 2"
            className="w-full min-w-0 rounded-md border border-gray-300 px-3 py-2.5 text-base sm:text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-200"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-3">
            <input
              data-testid="manual-city"
              placeholder="City / Town *"
              value={manual.city}
              onChange={(e) => setManual({ ...manual, city: e.target.value })}
              aria-label="City"
              className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2.5 text-base sm:text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-200"
            />
            <input
              data-testid="manual-county"
              placeholder="County"
              value={manual.county}
              onChange={(e) => setManual({ ...manual, county: e.target.value })}
              aria-label="County"
              className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2.5 text-base sm:text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-200"
            />
          </div>
          <button
            data-testid="manual-submit"
            onClick={handleManualSubmit}
            disabled={!manual.line1.trim() || !manual.city.trim()}
            className="w-full sm:w-auto min-h-[44px] rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            Use This Address
          </button>
        </div>
      )}

      {chosenAddress && (
        <div data-testid="selected-address" className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-600">Selected Address</p>
          <p className="mt-1 text-sm font-medium text-green-900">
            {chosenAddress.line1}{chosenAddress.line2 ? `, ${chosenAddress.line2}` : ""}, {chosenAddress.city}
          </p>
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          data-testid="next-btn"
          onClick={() => dispatch({ type: "SET_STEP", step: 2 })}
          disabled={!canProceed}
          className="w-full sm:w-auto min-h-[44px] rounded-lg bg-green-600 px-6 sm:px-8 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
