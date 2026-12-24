import { ArrowUpRight, FileSpreadsheet, FileText } from "lucide-react";
import Button from "@/components/ui/Button.jsx";
import { fileLink } from "@/lib/lists.js";

// Buttons for the Excel and PDF files that came with a mail. The server makes the links, and they work for some hours.
//   files   [{ name, kind: "excel" or "pdf", size, url }]
//   big     true = the main thing on this place (for a long list), otherwise smaller buttons

function sizeWords(bytes) {
  if (!bytes) {
    return "";
  }
  if (bytes < 1024 * 1024) {
    return ", " + Math.max(1, Math.round(bytes / 1024)) + " KB";
  }
  return ", " + (bytes / 1024 / 1024).toFixed(1) + " MB";
}

export default function FileLinks(props) {
  var rows = [];
  for (var i = 0; i < props.files.length; i++) {
    var file = props.files[i];
    var link = fileLink(file);
    if (link === "") {
      continue;
    }
    var Icon = FileSpreadsheet;
    var words = "Open the Excel file";
    if (file.kind === "pdf") {
      Icon = FileText;
      words = "Open the PDF";
    }
    var size = "sm";
    var variant = "outline";
    if (props.big) {
      size = "md";
      variant = "primary";
    }
    rows.push(
      <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button href={link} newTab={true} size={size} variant={variant}>
          <Icon size={16} aria-hidden="true" />
          {words}
          <ArrowUpRight size={15} aria-hidden="true" />
        </Button>
        <span className="min-w-0 truncate text-sm text-muted" title={file.name}>
          {file.name}
          {sizeWords(file.size)}
        </span>
      </li>
    );
  }
  if (rows.length === 0) {
    return null;
  }
  return <ul className="flex flex-col gap-3">{rows}</ul>;
}
