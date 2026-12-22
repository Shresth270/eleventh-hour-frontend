// Small label. The colour always carries one meaning:
//   tone "amber" = time pressure, "mint" = eligible, "rose" = not eligible,
//   "blue" = system / selected, "plain" = neutral detail
var TONES = {
  plain: "bg-panel-hi text-muted border-line",
  blue: "bg-signal/12 text-signal-text border-signal/30",
  amber: "bg-amber/12 text-amber-text border-amber/35",
  mint: "bg-mint/12 text-mint-text border-mint/35",
  rose: "bg-rose/12 text-rose-text border-rose/35",
};

export default function Chip(props) {
  var tone = props.tone || "plain";
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap " +
        TONES[tone] +
        " " +
        (props.className || "")
      }
    >
      {props.children}
    </span>
  );
}
