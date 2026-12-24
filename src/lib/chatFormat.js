// Helpers for the AI chat.
// A message on the screen looks like { role: "user" or "assistant", text, cards }.

// The server's rules (docs/api.md, POST /api/copilot/chat): at most 20 messages, taking turns, starting and ending
// with the user, 1000 letters for a question, 4000 for an answer, 16000 for everything together.
export var MAX_QUESTION = 1000;
var MAX_ANSWER = 4000;
var MAX_ALL = 16000;
var MAX_MESSAGES = 19; // starting and ending with the user means an odd number

// The part of the conversation we send along, so the assistant knows what "that one" means.
// When it gets too long, the oldest question and answer are left out first.
export function toServer(messages) {
  var list = [];
  for (var i = 0; i < messages.length; i++) {
    var limit = MAX_ANSWER;
    if (messages[i].role === "user") {
      limit = MAX_QUESTION;
    }
    list.push({ role: messages[i].role, content: messages[i].text.slice(0, limit) });
  }

  while (list.length > 1 && (list.length > MAX_MESSAGES || countLetters(list) > MAX_ALL)) {
    list = list.slice(2);
  }
  return list;
}

function countLetters(list) {
  var total = 0;
  for (var i = 0; i < list.length; i++) {
    total = total + list[i].content.length;
  }
  return total;
}

// Cuts an answer into blocks we can draw: { kind: "text", text } or { kind: "list", items }
export function toBlocks(text) {
  var lines = text.replace(/\*\*/g, "").split("\n");
  var blocks = [];
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (line === "") {
      continue;
    }
    if (/^[-*•]\s+/.test(line)) {
      var item = line.replace(/^[-*•]\s+/, "");
      var last = blocks[blocks.length - 1];
      if (last && last.kind === "list") {
        last.items.push(item);
      } else {
        blocks.push({ kind: "list", items: [item] });
      }
    } else {
      blocks.push({ kind: "text", text: line });
    }
  }
  return blocks;
}
