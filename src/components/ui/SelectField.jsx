import { useId } from "react";
import { ChevronDown } from "lucide-react";

// A box to pick one thing from a list, with its label.
//   label, value, onChange(value)
//   choices     [{ value, label }]
//   hint        small text under the box
//   labelSide   something at the right end of the label row
export default function SelectField(props) {
  var id = useId();

  var options = [];
  for (var i = 0; i < props.choices.length; i++) {
    options.push(
      <option key={props.choices[i].value} value={props.choices[i].value} className="bg-panel text-text">
        {props.choices[i].label}
      </option>
    );
  }

  function handleChange(event) {
    props.onChange(event.target.value);
  }

  var hint = null;
  if (props.hint) {
    hint = <p className="mt-1.5 text-sm text-muted">{props.hint}</p>;
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {props.label}
        </label>
        {props.labelSide}
      </div>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={props.value}
          onChange={handleChange}
          className="h-12 w-full cursor-pointer appearance-none truncate rounded-xl border border-line bg-night pr-11 pl-4 text-base transition-[border-color,box-shadow] duration-150 focus:border-signal-text focus:ring-4 focus:ring-signal/20 focus:outline-none"
        >
          {options}
        </select>
        <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted" />
      </div>
      {hint}
    </div>
  );
}
