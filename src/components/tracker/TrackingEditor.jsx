import NotesBox from "./NotesBox.jsx";
import ReminderPicker from "./ReminderPicker.jsx";
import StepPicker from "./StepPicker.jsx";

// Everything you can change about a tracked card: how far you are, a reminder, and your notes.
// Used in the side panel of the tracker and on a card's own page.
//   entry                { _id, status, notes, reminderAt }
//   item                 the card
//   onChange(changes)    async, for example onChange({ status: "applied" }). Gives back true when it was saved.

export default function TrackingEditor(props) {
  var entry = props.entry;

  function pickStep(status) {
    props.onChange({ status: status });
  }
  function pickReminder(value) {
    props.onChange({ reminderAt: value });
  }
  function saveNotes(text) {
    return props.onChange({ notes: text });
  }

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h3 className="mb-2.5 text-sm font-medium">How far are you?</h3>
        <StepPicker value={entry.status} onPick={pickStep} />
      </section>
      <section>
        <h3 className="mb-2.5 text-sm font-medium">Remind me</h3>
        <ReminderPicker item={props.item} value={entry.reminderAt} onPick={pickReminder} />
        <p className="mt-2.5 text-sm text-muted">When it's time, you see it in the bell on this site.</p>
      </section>
      <section>
        <h3 className="mb-2.5 text-sm font-medium">Your notes</h3>
        <NotesBox key={entry._id} value={entry.notes} onSave={saveNotes} />
      </section>
    </div>
  );
}
