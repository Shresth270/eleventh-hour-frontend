import { Check } from "lucide-react";
import InteractiveCard from "@/components/ui/InteractiveCard.jsx";
import PassClock from "./PassClock.jsx";
import useNow from "@/lib/useNow.js";
import { CODE_LIFE_MS, showMinutes } from "@/lib/codes.js";
import { APP_NAME } from "@/config.js";

// The blue pass next to the login and signup forms: the logo, opened up into a card.
// It fills in while you type, and its clock runs down while a code is on its way.
// On phones it is a thin strip above the form.
// Screen readers skip it (see AuthLayout), because the form says the same things in words.
//   name, email   what the pass shows (grey example text when empty)
//   status        a few words at the bottom, for example "Welcome back"
//   sentAt        when a code was sent (0 = none), starts the clock
//   done          true = the code was right

export default function PassCard(props) {
  var running = props.sentAt > 0 && !props.done;
  var now = useNow(running);

  var left = 0;
  var passed = 0;
  if (running) {
    left = Math.min(CODE_LIFE_MS, Math.max(0, props.sentAt + CODE_LIFE_MS - now));
    passed = 1 - left / CODE_LIFE_MS;
  }

  var status = props.status;
  var icon = null;
  if (props.done) {
    status = "You're in!";
    icon = <Check size={14} strokeWidth={3} />;
  } else if (running && left > 0) {
    status = "Your code works for " + showMinutes(left);
  } else if (running) {
    status = "This code is too old now";
  }

  var name = props.name || "Your name";
  var nameColour = "";
  if (!props.name) {
    nameColour = " text-white/60";
  }

  return (
    <InteractiveCard bare={true} tilt={7} className="pass-card rounded-[1.75rem] shadow-card lg:mx-auto lg:max-w-[27rem]">
      <div className="flex items-center justify-between gap-4 px-5 py-4 text-white lg:aspect-[1.5] lg:flex-col lg:items-stretch lg:p-7">
        <div className="order-2 lg:order-1 lg:flex lg:items-start lg:justify-between">
          <p className="hidden font-display text-lg font-bold tracking-tight lg:block">{APP_NAME}</p>
          <PassClock passed={passed} done={props.done} className="size-[4.5rem] lg:size-32" />
        </div>
        <div className="order-1 min-w-0 lg:order-2">
          <p className={"truncate font-display text-xl leading-tight font-semibold tracking-tight lg:text-3xl" + nameColour}>{name}</p>
          <p className="mt-0.5 truncate text-sm text-white/85 lg:mt-1">{props.email || "your VIT email"}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium tabular-nums lg:mt-3">
            {icon}
            {status}
          </p>
        </div>
      </div>
    </InteractiveCard>
  );
}
