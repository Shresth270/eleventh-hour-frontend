// Small helpers for VIT email addresses.

export var VIT_ENDING = "@vitstudent.ac.in";

// Adds the ending when someone types only the first part:
//   "asha.rao2024"  ->  "asha.rao2024@vitstudent.ac.in"
export function finishEmail(text) {
  var email = text.trim().toLowerCase();
  if (email !== "" && email.indexOf("@") === -1) {
    email = email + VIT_ENDING;
  }
  return email;
}

// The backend checks the same rule
export function isVitEmail(email) {
  return email.length <= 100 && /^[a-z0-9._%+-]+@vitstudent\.ac\.in$/.test(email);
}

// VIT emails are made from the student's name:
//   "asha.rao2024@vitstudent.ac.in"  ->  "Asha Rao"
export function nameFromEmail(email) {
  var start = email.split("@")[0];
  var letters = start.split(/[0-9]/)[0]; // everything before the year
  var words = letters.split(/[^a-zA-Z]+/); // cut at dots and dashes

  var name = "";
  for (var i = 0; i < words.length; i++) {
    if (words[i] === "") {
      continue;
    }
    name = name + " " + words[i].charAt(0).toUpperCase() + words[i].slice(1).toLowerCase();
  }
  return name.trim();
}
