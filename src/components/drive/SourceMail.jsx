import { Paperclip } from "lucide-react";
import { showDay, toTime } from "@/lib/dates.js";
import { fileLink } from "@/lib/lists.js";

// The mail this card was made from, on light paper like a real mail.
// The server keeps only the first 600 letters of it.
//   mail          { subject, date, attachments } (subject and date are null when the mail was deleted)
//   description   the start of the mail's text
//   kind          of the card: only a registration is something you apply to
//   files         files we can open here: [{ name, url }]. The others are only in the mail itself.

function linkFor(files, name) {
  for (var i = 0; i < files.length; i++) {
    if (files[i].name === name) {
      return fileLink(files[i]);
    }
  }
  return "";
}

export default function SourceMail(props) {
  var mail = props.mail || { subject: null, date: null, attachments: [] };

  var date = null;
  if (mail.date) {
    date = <p className="mt-1 text-[#5b6478]">Came on {showDay(toTime(mail.date))}</p>;
  }

  var text = null;
  if (props.description) {
    var words = props.description;
    if (words.length >= 600) {
      words = words + "...";
    }
    text = <div className="mt-3 border-t border-[#d5dae4] pt-3 whitespace-pre-line [overflow-wrap:anywhere]">{words}</div>;
  }

  var files = null;
  if (mail.attachments && mail.attachments.length > 0) {
    var names = [];
    var title = "Files:";
    for (var i = 0; i < mail.attachments.length; i++) {
      var name = <span className="truncate">{mail.attachments[i]}</span>;
      var link = linkFor(props.files || [], mail.attachments[i]);
      if (link !== "") {
        name = (
          <a href={link} target="_blank" rel="noopener noreferrer" className="truncate text-[#1f3fd6] underline underline-offset-2">
            {mail.attachments[i]}
          </a>
        );
      } else {
        title = "Files (open them from the mail in your inbox):";
      }
      names.push(
        <li key={i} className="flex min-w-0 items-center gap-2">
          <Paperclip size={13} className="shrink-0 text-[#5b6478]" aria-hidden="true" />
          {name}
        </li>
      );
    }
    files = (
      <div className="mt-3 border-t border-[#d5dae4] pt-3">
        <p className="text-[#5b6478]">{title}</p>
        <ul className="mt-1.5 flex flex-col gap-1">{names}</ul>
      </div>
    );
  }

  var advice = "Check the mail in your inbox to be sure.";
  if (props.kind === "registration") {
    advice = "Check the mail in your inbox before you apply.";
  }

  return (
    <section>
      <h2 className="sr-only">The mail</h2>
      <div
        className="rounded-xl border border-paper-line bg-paper p-5 text-[13px] leading-[1.6] text-paper-ink shadow-paper"
        style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      >
        <p className="text-sm leading-snug font-bold">{mail.subject || "This mail is not saved any more"}</p>
        {date}
        {text}
        {files}
      </div>
      <p className="mt-3 text-sm text-muted">
        We read all of this from the mail, and we can make mistakes. {advice}
      </p>
    </section>
  );
}
