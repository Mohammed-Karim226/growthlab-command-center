/**
 * Root loading UI — shown by Next.js while the root segment suspends.
 */
export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div
        className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}
