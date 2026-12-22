import CountUp from "./CountUp.jsx";
import { LANDING_STATS, APP_NAME } from "@/config.js";

// One sentence with two numbers that count up. The numbers live in config.js.
export default function StatsLine() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <p className="max-w-3xl font-display text-2xl leading-snug font-medium text-muted sm:text-3xl">
        So far, {APP_NAME} has read{" "}
        <span className="text-text">
          <CountUp value={LANDING_STATS.mailsRead} />+
        </span>{" "}
        mails and turned them into{" "}
        <span className="text-text">
          <CountUp value={LANDING_STATS.drivesTracked} />+
        </span>{" "}
        drives you can filter, track and get reminders for.
      </p>
    </section>
  );
}
