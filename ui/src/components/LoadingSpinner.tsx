export default function LoadingSpinner({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10" data-testid="loading-spinner">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-green-600" />
      <p className="mt-3 text-sm text-gray-500">{message}</p>
    </div>
  );
}
