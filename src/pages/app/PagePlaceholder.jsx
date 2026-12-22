// Temporary page body until the real page is built in a later phase.
export default function PagePlaceholder(props) {
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">{props.title}</h1>
      <p className="mt-3 max-w-prose text-muted">{props.text}</p>
    </div>
  );
}
