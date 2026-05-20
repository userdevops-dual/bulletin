export default function PostSkeleton() {
  return (
    <div className="px-4 py-3 border-b border-border flex gap-3 animate-pulse">
      <div className="w-10 h-10 rounded-full bg-secondary flex-shrink-0" />
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-3.5 w-20 bg-secondary rounded" />
          <div className="h-3.5 w-14 bg-secondary/60 rounded" />
        </div>
        <div className="space-y-1.5">
          <div className="h-3.5 w-full bg-secondary/40 rounded" />
          <div className="h-3.5 w-3/4 bg-secondary/30 rounded" />
        </div>
        <div className="flex items-center gap-12 mt-3">
          <div className="h-3 w-6 bg-secondary/20 rounded" />
          <div className="h-3 w-6 bg-secondary/20 rounded" />
          <div className="h-3 w-6 bg-secondary/20 rounded" />
          <div className="h-3 w-6 bg-secondary/20 rounded" />
        </div>
      </div>
    </div>
  );
}
