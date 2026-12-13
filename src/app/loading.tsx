export default function RootLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading PaySplit"
      className="mx-auto flex min-h-screen max-w-[1280px] flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="h-10 w-44 animate-pulse rounded-xl bg-gray-100" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((slot) => (
          <div key={slot} className="h-28 animate-pulse rounded-2xl border border-gray-100 bg-gray-50" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-gray-100 bg-gray-50" />
    </div>
  );
}
