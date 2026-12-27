export default function CredentialLoading() {
  return (
    <div className="min-h-screen bg-transparent text-foreground selection:bg-primary/20 relative">
      <main className="max-w-[720px] mx-auto px-4 sm:px-6 md:px-8 pt-24 sm:pt-28 pb-24 sm:pb-32 w-full">
        {/* Header Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-10 animate-pulse">
          <div className="h-4 w-32 bg-muted rounded" />
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="h-6 w-28 bg-muted rounded" />
            <div className="h-6 w-20 bg-muted rounded" />
          </div>
        </div>

        {/* Certificate Preview Skeleton */}
        <div className="w-full rounded-xl border border-border/80 bg-card/40 p-4 sm:p-6 md:p-8 flex items-center justify-center mb-8 sm:mb-10 animate-pulse">
          <div className="w-full aspect-[16/10] max-w-[660px] rounded-lg border border-border/80 bg-muted/60" />
        </div>

        {/* Title Skeleton */}
        <div className="mb-6 animate-pulse">
          <div className="h-3 w-28 bg-muted rounded mb-3" />
          <div className="h-9 sm:h-12 w-3/4 bg-muted rounded mb-2" />
          <div className="h-9 sm:h-12 w-1/2 bg-muted rounded" />
        </div>

        {/* Metadata Skeleton */}
        <div className="flex flex-wrap items-center gap-4 mb-6 sm:mb-8 animate-pulse">
          <div className="h-4 w-32 bg-muted rounded" />
          <div className="h-4 w-36 bg-muted rounded" />
          <div className="h-6 w-48 bg-muted rounded" />
        </div>

        {/* Description Skeleton */}
        <div className="space-y-2 mb-8 sm:mb-10 animate-pulse max-w-2xl">
          <div className="h-3.5 w-full bg-muted rounded" />
          <div className="h-3.5 w-5/6 bg-muted rounded" />
          <div className="h-3.5 w-4/6 bg-muted rounded" />
        </div>

        {/* Actions Skeleton */}
        <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-border/80 animate-pulse">
          <div className="h-10 w-36 bg-muted rounded-lg" />
          <div className="h-10 w-36 bg-muted rounded-lg" />
        </div>
      </main>
    </div>
  );
}
