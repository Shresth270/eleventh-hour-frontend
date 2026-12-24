// The steps a card goes through in your tracker. The backend uses the same words in "status".
//   label   the name of the step
//   button  what the Track button says ("saved" is simply "Tracked")
//   empty   what an empty column says
export var STEPS = [
  { value: "saved", label: "Saved", button: "Tracked", empty: "Press Track on a card, and it lands here." },
  { value: "applied", label: "Applied", button: "Applied", empty: "You sent the form? Put the card here." },
  { value: "shortlisted", label: "Shortlisted", button: "Shortlisted", empty: "Your name is on the list? Put the card here." },
  { value: "interviewing", label: "Interviewing", button: "Interviewing", empty: "You talk to the company? Put the card here." },
  { value: "offered", label: "Offered", button: "Offered", empty: "You got it!" },
  { value: "rejected", label: "Not picked", button: "Not picked", empty: "It happens. The next one is coming." },
];

export function stepFor(status) {
  for (var i = 0; i < STEPS.length; i++) {
    if (STEPS[i].value === status) {
      return STEPS[i];
    }
  }
  return STEPS[0];
}
