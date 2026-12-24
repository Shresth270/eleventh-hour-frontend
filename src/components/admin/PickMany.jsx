// A row of small buttons where you can pick several (branches, batches).
//   label               for the heading and screen readers
//   choices             a list of texts or numbers
//   value               the picked ones
//   onChange(list)
//   nameOf(choice)      optional: the full name of a choice, shown when the mouse rests on it
//   hint
export default function PickMany(props) {
  function makeToggle(choice) {
    return function () {
      var list = [];
      var found = false;
      for (var i = 0; i < props.value.length; i++) {
        if (props.value[i] === choice) {
          found = true;
        } else {
          list.push(props.value[i]);
        }
      }
      if (!found) {
        list.push(choice);
      }
      props.onChange(list);
    };
  }

  var buttons = [];
  for (var i = 0; i < props.choices.length; i++) {
    var active = props.value.indexOf(props.choices[i]) !== -1;
    var colours = "border-line bg-night text-muted hover:border-signal-text/50 hover:text-text";
    if (active) {
      colours = "border-signal bg-signal text-white";
    }
    var name;
    if (props.nameOf) {
      name = props.nameOf(props.choices[i]);
    }
    buttons.push(
      <button
        key={props.choices[i]}
        type="button"
        aria-pressed={active}
        title={name}
        onClick={makeToggle(props.choices[i])}
        className={"h-9 cursor-pointer rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 " + colours}
      >
        {props.choices[i]}
      </button>
    );
  }

  return (
    <div role="group" aria-label={props.label}>
      <p className="text-sm font-medium">{props.label}</p>
      <div className="mt-2 flex flex-wrap gap-2">{buttons}</div>
      <p className="mt-1.5 text-sm text-muted">{props.hint}</p>
    </div>
  );
}
