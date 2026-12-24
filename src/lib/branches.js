// The 19 B.Tech branches at VIT, in the same order as on VIT's own page:
// https://vit.ac.in/engineering-programmes-vellore-campus
//   value   the short name. It stands on the cards, and the backend has the same ones (src/utils/branches.js there).
//   label   the words in the list on the profile page
// If VIT adds a branch, add it here and in the backend.
export var BRANCHES = [
  { value: "BIO", label: "Biotechnology" },
  { value: "CHEM", label: "Chemical Engineering" },
  { value: "CIVIL", label: "Civil Engineering" },
  { value: "CIVIL-LT", label: "Civil Engineering (with L&T)" },
  { value: "CSE", label: "CSE (Computer Science)" },
  { value: "AIML", label: "CSE (AI and Machine Learning)" },
  { value: "AIDE", label: "CSE (AI and Data Engineering)" },
  { value: "BIOINFO", label: "CSE (Bioinformatics)" },
  { value: "CSBS", label: "CSE and Business Systems" },
  { value: "CYBER", label: "CSE (Cyber Security)" },
  { value: "DS", label: "CSE (Data Science)" },
  { value: "EEE", label: "EEE (Electrical and Electronics)" },
  { value: "ECM", label: "Electronics and Computer" },
  { value: "ECE", label: "ECE (Electronics and Communication)" },
  { value: "EIE", label: "EIE (Electronics and Instrumentation)" },
  { value: "VLSI", label: "Electronics (VLSI Design)" },
  { value: "HST", label: "Health Sciences and Technology" },
  { value: "IT", label: "IT (Information Technology)" },
  { value: "MECH", label: "Mechanical Engineering" },
];

// The same short names for the admin's buttons. The ones that are in most mails come first.
export var BRANCH_CODES = [
  "CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "CHEM", "BIO", "HST",
  "AIML", "AIDE", "DS", "CYBER", "BIOINFO", "CSBS", "VLSI", "ECM", "EIE", "CIVIL-LT",
];

// Is it on the list? Old cards and profiles can still have one that is gone, like "AI".
export function isBranch(code) {
  return BRANCH_CODES.indexOf(code) !== -1;
}

// "CYBER" -> "CSE (Cyber Security)"
export function branchName(code) {
  for (var i = 0; i < BRANCHES.length; i++) {
    if (BRANCHES[i].value === code) {
      return BRANCHES[i].label;
    }
  }
  return code;
}
