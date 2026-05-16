const Skeleton = ({ rows = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="h-24 animate-pulse rounded-lg bg-white/70" />
    ))}
  </div>
);

export default Skeleton;
