import useSlow from "@/lib/useSlow.js";

// Shows up under a button when the server needs long to answer, and says why.
//   busy   true while waiting for the server
export default function SlowNote(props) {
  var slow = useSlow(props.busy);
  var text = "";
  if (slow) {
    text = "Our server was asleep. We are waking it up. This can take a minute.";
  }
  return (
    <p role="status" className="mt-3 text-center text-sm text-muted empty:mt-0">
      {text}
    </p>
  );
}
