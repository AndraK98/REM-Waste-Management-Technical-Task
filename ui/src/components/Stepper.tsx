const STEPS = [
  { num: 1, label: "Postcode" },
  { num: 2, label: "Waste Type" },
  { num: 3, label: "Select Skip" },
  { num: 4, label: "Review" },
] as const;

interface StepperProps {
  current: number;
}

export default function Stepper({ current }: StepperProps) {
  return (
    <nav aria-label="Booking progress" data-testid="stepper" className="mb-4 sm:mb-8">
      <ol className="flex items-center justify-between gap-0 sm:gap-2">
        {STEPS.map(({ num, label }) => {
          const isActive = num === current;
          const isCompleted = num < current;
          return (
            <li key={num} className="flex flex-1 flex-col items-center gap-0.5 sm:gap-1 min-w-0">
              <div className="flex w-full items-center">
                {num > 1 && (
                  <div
                    className={`h-0.5 flex-1 min-w-0 transition-colors ${
                      isCompleted || isActive ? "bg-green-500" : "bg-gray-300"
                    }`}
                  />
                )}
                <div
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-green-600 text-white ring-2 sm:ring-4 ring-green-100"
                      : isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {isCompleted ? (
                    <svg className="h-3 w-3 sm:h-4 sm:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    num
                  )}
                </div>
                {num < STEPS.length && (
                  <div
                    className={`h-0.5 flex-1 min-w-0 transition-colors ${
                      isCompleted ? "bg-green-500" : "bg-gray-300"
                    }`}
                  />
                )}
              </div>
              <span
                className={`text-[10px] sm:text-xs font-medium truncate w-full text-center ${
                  isActive ? "text-green-700" : isCompleted ? "text-green-600" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
