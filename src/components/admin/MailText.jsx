import { Paperclip } from "lucide-react";
import Notice from "@/components/ui/Notice.jsx";
import { showDayAndTime, toTime } from "@/lib/dates.js";

// The whole mail behind a card, on light paper, for the admin who checks it.
//   mail          { subject, from, date, text, attachments }, or null when it is not saved any more
//   mergedMails   other mails that were about the same thing: [{ _id, subject, date }]

export default function MailText(props) {
  var mail = props.mail;
  if (!mail) {
    return <Notice>The mail behind this card is not saved any more. You can still change the card.</Notice>;
  }

  var from = "";
  if (mail.from) {
    from = (mail.from.name || mail.from.address || "") + ", ";
  }

  var files = null;
  if (mail.attachments.length > 0) {
    var names = [];
    for (var i = 0; i < mail.attachments.length; i++) {
      names.push(
        <li key={i} className="flex min-w-0 items-center gap-2">
          <Paperclip size={13} className="shrink-0 text-[#5b6478]" aria-hidden="true" />
          <span className="truncate">{mail.attachments[i]}</span>
        </li>
      );
    }
    files = <ul className="mt-3 flex flex-col gap-1 border-t border-[#d5dae4] pt-3">{names}</ul>;
  }

  var others = null;
  if (props.mergedMails.length > 0) {
    var lines = [];
    for (var m = 0; m < props.mergedMails.length; m++) {
      lines.push(
        <li key={props.mergedMails[m]._id} className="break-words">
          {props.mergedMails[m].subject} ({showDayAndTime(toTime(props.mergedMails[m].date), true)})
        </li>
      );
    }
    others = (
      <div className="mt-4 text-sm text-muted">
        <p>These mails were about the same thing:</p>
        <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-5">{lines}</ul>
      </div>
    );
  }

  // tabIndex makes the box reachable with the keyboard, so it can be scrolled without a mouse
  return (
    <section>
      <h2 className="sr-only">The mail</h2>
      <div
        role="region"
        aria-label="The text of the mail"
        tabIndex={0}
        className="max-h-[70vh] overflow-y-auto overscroll-contain rounded-xl border border-paper-line bg-paper p-5 text-[13px] leading-[1.6] text-paper-ink shadow-paper"
        style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      >
        <p className="text-sm leading-snug font-bold break-words">{mail.subject || "(No subject)"}</p>
        <p className="mt-1 text-[#5b6478]">
          {from}
          {showDayAndTime(toTime(mail.date), true)}
        </p>
        <div className="mt-3 border-t border-[#d5dae4] pt-3 whitespace-pre-line [overflow-wrap:anywhere]">
          {mail.text || "(This mail has no text.)"}
        </div>
        {files}
      </div>
      {others}
    </section>
  );
}
