import { BookingProvider, useBooking } from "./context/BookingContext";
import Stepper from "./components/Stepper";
import PostcodeLookup from "./pages/PostcodeLookup";
import WasteType from "./pages/WasteType";
import SkipSelection from "./pages/SkipSelection";
import ReviewConfirm from "./pages/ReviewConfirm";

function BookingWizard() {
  const { step, bookingId } = useBooking();

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="mx-auto max-w-3xl px-3 py-3 sm:px-4 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg bg-green-600 text-base sm:text-lg font-bold text-white">
              R
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-gray-900 truncate">REM Waste</h1>
              <p className="text-xs text-gray-500">Skip Hire Booking</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-3 py-4 sm:px-4 sm:py-8 min-w-0">
        {!bookingId && <Stepper current={step} />}
        <div className="rounded-xl sm:rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-8 min-w-0">
          {step === 1 && <PostcodeLookup />}
          {step === 2 && <WasteType />}
          {step === 3 && <SkipSelection />}
          {step === 4 && <ReviewConfirm />}
        </div>
      </main>

      <footer className="border-t border-gray-200 py-4 sm:py-6 text-center text-xs text-gray-400 px-3">
        &copy; {new Date().getFullYear()} REM Waste Management. All rights reserved.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BookingProvider>
      <BookingWizard />
    </BookingProvider>
  );
}
