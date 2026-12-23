// A tiny clock with a turning hand, used where other apps show a spinner.
// It takes the colour of the text around it.
//   size   in pixels (default 16)
export default function MiniClock(props) {
  var size = props.size || 16;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true" className="shrink-0">
      <circle cx="8" cy="8" r="6.5" strokeWidth="1.6" opacity="0.4" />
      <path d="M8 8V3.6" strokeWidth="1.8" strokeLinecap="round" className="clock-spin" />
    </svg>
  );
}
