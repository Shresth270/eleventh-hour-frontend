// The feed's filters live in the address bar, for example /app/feed?tab=new&type=internship&q=robot
// So a refresh, the back button and a shared link all keep them.

export var TYPE_CHOICES = [
  { value: "", label: "All types" },
  { value: "internship", label: "Internships" },
  { value: "placement", label: "Placements" },
  { value: "other", label: "Other" },
];

export var KIND_CHOICES = [
  { value: "", label: "All mails" },
  { value: "registration", label: "Registrations" },
  { value: "test", label: "Tests" },
  { value: "interview", label: "Interviews" },
  { value: "shortlist", label: "Shortlists" },
  { value: "result", label: "Results" },
  { value: "info", label: "News" },
];

function pick(choices, value) {
  for (var i = 0; i < choices.length; i++) {
    if (choices[i].value === value) {
      return value;
    }
  }
  return "";
}

// Reads the filters from the address. Anything we don't know is ignored.
//   tab    "soon" (coming up) or "new" (newest)
//   type   "" or one of TYPE_CHOICES
//   kind   "" or one of KIND_CHOICES
//   q      the search text
//   fits   true = hide the ones I can't apply to
export function readFilters(params) {
  var tab = "soon";
  if (params.get("tab") === "new") {
    tab = "new";
  }
  return {
    tab: tab,
    type: pick(TYPE_CHOICES, params.get("type")),
    kind: pick(KIND_CHOICES, params.get("kind")),
    q: (params.get("q") || "").slice(0, 50),
    fits: params.get("fits") === "yes",
  };
}

// The other way round: filters -> the part after "?" in the address
export function toAddress(filters) {
  var params = new URLSearchParams();
  if (filters.tab === "new") {
    params.set("tab", "new");
  }
  if (filters.type) {
    params.set("type", filters.type);
  }
  if (filters.kind) {
    params.set("kind", filters.kind);
  }
  if (filters.q) {
    params.set("q", filters.q);
  }
  if (filters.fits) {
    params.set("fits", "yes");
  }
  return params;
}

// Filters -> what the server wants to hear (see GET /api/opportunities in docs/api.md)
export function toServerQuery(filters) {
  var params = new URLSearchParams();
  if (filters.tab === "soon") {
    params.set("upcoming", "true");
  }
  if (filters.type) {
    params.set("type", filters.type);
  }
  if (filters.kind) {
    params.set("kind", filters.kind);
  }
  if (filters.q) {
    params.set("q", filters.q);
  }
  if (filters.fits) {
    params.set("eligible", "true");
  }
  return params.toString();
}

export function anyFilter(filters) {
  return Boolean(filters.type || filters.kind || filters.q || filters.fits);
}
