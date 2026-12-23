// A short message in the middle of the page, for when there are no cards to show.
//   title, text
//   children   buttons
export default function FeedMessage(props) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-14 text-center">
      <h2 className="font-display text-xl font-semibold">{props.title}</h2>
      <p className="mt-2 max-w-sm text-muted">{props.text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 empty:hidden">{props.children}</div>
    </div>
  );
}
