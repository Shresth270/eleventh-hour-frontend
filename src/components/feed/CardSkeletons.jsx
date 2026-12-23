// Grey shapes in the form of cards, shown while the feed loads.
// A soft light runs over them (.skeleton in index.css).

function Skeleton() {
  return (
    <div className="rounded-2xl border border-line bg-panel p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="skeleton size-10 rounded-xl" />
        <div className="flex-1">
          <div className="skeleton h-4 w-32 rounded-md" />
          <div className="skeleton mt-2 h-3 w-24 rounded-md" />
        </div>
        <div className="skeleton h-6 w-24 rounded-full" />
      </div>
      <div className="skeleton mt-4 h-3 w-48 rounded-md" />
      <div className="mt-4 flex gap-1.5">
        <div className="skeleton h-6 w-24 rounded-full" />
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>
      <div className="mt-5 flex items-center justify-between">
        <div className="skeleton h-6 w-28 rounded-full" />
        <div className="skeleton h-8 w-25 rounded-lg" />
      </div>
    </div>
  );
}

export default function CardSkeletons() {
  var shapes = [];
  for (var i = 0; i < 6; i++) {
    shapes.push(<Skeleton key={i} />);
  }
  return (
    <div role="status">
      <span className="sr-only">Loading the cards</span>
      <div aria-hidden="true" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {shapes}
      </div>
    </div>
  );
}
