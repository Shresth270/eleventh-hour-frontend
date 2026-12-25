import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { api } from "@/lib/api.js";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import { useTracker } from "@/context/TrackerContext.jsx";
import Button from "@/components/ui/Button.jsx";
import MiniClock from "@/components/ui/MiniClock.jsx";
import Notice from "@/components/ui/Notice.jsx";
import Sheet from "@/components/ui/Sheet.jsx";
import ChatMessage from "./ChatMessage.jsx";
import { MAX_QUESTION, toServer } from "@/lib/chatFormat.js";
import useNow from "@/lib/useNow.js";
import useSlow from "@/lib/useSlow.js";

// The AI chat (Ctrl+K). You ask in plain words, the server looks through your cards and answers.
// The server remembers nothing: we send the conversation along with every question.
// The conversation stays while you move around in the app, and is gone when you log out.
//   open, onClose()
//   enabled   false = the server has no AI key. Only the admin sees the panel then, with a note.

var IDEAS = [
  "What closes this week?",
  "What can I apply to?",
  "Which internships pay more than 40000?",
  "When is my next test?",
  "What is in my tracker?",
];

export default function ChatPanel(props) {
  var cache = useFeedCache();
  var tracker = useTracker();
  var now = useNow(props.open, 30 * 1000);
  var endRef = useRef(null);
  var listRef = useRef(null);
  var boxRef = useRef(null);
  var runRef = useRef(0); // goes up with "Start over", so a late answer to the old chat is ignored

  var messagesState = useState([]);
  var messages = messagesState[0];
  var setMessages = messagesState[1];

  var draftState = useState("");
  var draft = draftState[0];
  var setDraft = draftState[1];

  var waitingState = useState(false);
  var waiting = waitingState[0];
  var setWaiting = waitingState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var slow = useSlow(waiting, 9000);

  // Keep the newest message in view. A new answer shows from its question on, because a long one is read from the top.
  useEffect(
    function () {
      if (!props.open || !endRef.current) {
        return;
      }
      endRef.current.scrollIntoView({ block: "end" });
      var last = messages.length - 1;
      if (last > 0 && messages[last].role === "assistant" && listRef.current) {
        listRef.current.children[last - 1].scrollIntoView({ block: "start" });
      }
    },
    [messages, waiting, error, props.open]
  );

  // Sends the whole conversation. The last message in it is the question.
  async function ask(conversation) {
    var run = runRef.current;
    setMessages(conversation);
    setError("");
    setWaiting(true);
    try {
      var data = await api.post("/api/copilot/chat", { messages: toServer(conversation) });
      if (run !== runRef.current) {
        return;
      }
      setMessages(conversation.concat([{ role: "assistant", text: data.reply, cards: data.opportunities }]));
      // The assistant saved or changed something: the tracker, the bell and the feed must load again
      if (data.trackerChanged) {
        tracker.touch();
        cache.clear();
      }
    } catch (err) {
      if (run !== runRef.current) {
        return;
      }
      setError(err.message);
    }
    setWaiting(false);
  }

  function send(text) {
    var question = text.trim();
    if (question === "" || waiting) {
      return;
    }
    // If the last question got no answer, the new one takes its place
    var before = messages;
    if (before.length > 0 && before[before.length - 1].role === "user") {
      before = before.slice(0, before.length - 1);
    }
    setDraft("");
    ask(before.concat([{ role: "user", text: question }]));
  }

  function askAgain() {
    ask(messages);
  }

  function startOver() {
    runRef.current = runRef.current + 1;
    setMessages([]);
    setError("");
    setWaiting(false);
    if (boxRef.current) {
      boxRef.current.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    send(draft);
  }

  function handleDraft(event) {
    setDraft(event.target.value);
  }

  // Enter sends. Shift+Enter makes a new line.
  function handleKey(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(draft);
    }
  }

  function makeIdea(text) {
    return function () {
      send(text);
    };
  }

  // ---------- switched off ----------

  if (!props.enabled) {
    return (
      <Sheet open={props.open} onClose={props.onClose} title="Ask a question">
        <Notice>
          <p className="font-medium">The chat is switched off.</p>
          <p className="mt-1">
            Only you see this, because you are the admin. The backend needs an AI key to switch it on, and the one from
            Groq is free. Put <code>GROQ_API_KEY</code> into <code>.env</code> on your laptop, and into the settings on
            Render for the live site. Students see the chat after that.
          </p>
        </Notice>
      </Sheet>
    );
  }

  // ---------- the conversation ----------

  var list = [];
  for (var i = 0; i < messages.length; i++) {
    list.push(
      <motion.li
        key={i}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="scroll-mt-4"
      >
        <ChatMessage message={messages[i]} now={now} onOpenCard={props.onClose} />
      </motion.li>
    );
  }

  var start = null;
  if (messages.length === 0) {
    var ideas = [];
    for (var j = 0; j < IDEAS.length; j++) {
      ideas.push(
        <button
          key={IDEAS[j]}
          type="button"
          onClick={makeIdea(IDEAS[j])}
          className="cursor-pointer rounded-2xl border border-line bg-panel px-4 py-3 text-left font-medium transition-colors hover:border-signal-text/50 hover:bg-panel-hi"
        >
          {IDEAS[j]}
        </button>
      );
    }
    start = (
      <div>
        <p className="font-display text-xl leading-snug font-semibold">Ask me about your cards.</p>
        <p className="mt-1.5 text-muted">Write it like you would ask a friend. I can also save a card for you, or set a reminder.</p>
        <div className="mt-5 flex flex-col gap-2">{ideas}</div>
        <p className="mt-5 text-sm text-muted">
          The answers come from an AI company. It sees your question, your marks and your tracker, but not your name or
          register number.
        </p>
      </div>
    );
  }

  var thinking = null;
  if (waiting) {
    var words = "Looking through your cards...";
    if (slow) {
      words = "Still looking. This one takes a bit longer...";
    }
    thinking = (
      <p className="flex items-center gap-2.5 text-muted">
        <MiniClock size={18} />
        {words}
      </p>
    );
  }

  var problem = null;
  if (error) {
    problem = (
      <Notice tone="error">
        <p>{error}</p>
        <button type="button" onClick={askAgain} className="mt-1.5 cursor-pointer font-medium text-signal-text underline underline-offset-4">
          Ask again
        </button>
      </Notice>
    );
  }

  var overButton = null;
  if (messages.length > 0) {
    overButton = (
      <Button variant="ghost" size="sm" onClick={startOver}>
        Start over
      </Button>
    );
  }

  return (
    <Sheet
      open={props.open}
      onClose={props.onClose}
      title="Ask a question"
      side={overButton}
      full={true}
      footer={
        <form onSubmit={handleSubmit}>
          <div className="flex items-end gap-2 rounded-2xl border border-line bg-night p-1.5 pl-4 transition-[border-color,box-shadow] focus-within:border-signal-text focus-within:ring-4 focus-within:ring-signal/20">
            <textarea
              ref={boxRef}
              data-focus="true"
              value={draft}
              onChange={handleDraft}
              onKeyDown={handleKey}
              rows={1}
              maxLength={MAX_QUESTION}
              enterKeyHint="send"
              aria-label="Your question"
              placeholder="Type your question"
              className="field-sizing-content max-h-36 min-h-10 min-w-0 grow resize-none bg-transparent py-2 leading-6 placeholder:text-muted/75 focus:outline-none"
            />
            <button
              type="submit"
              disabled={draft.trim() === "" || waiting}
              aria-label="Send"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-signal text-white transition-colors hover:bg-signal-hi disabled:pointer-events-none disabled:opacity-40"
            >
              <ArrowUp size={19} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2.5 text-center text-xs text-muted">The AI can make mistakes. Check the mail before you apply.</p>
        </form>
      }
    >
      {start}
      <ol ref={listRef} aria-live="polite" className="flex flex-col gap-5">
        {list}
      </ol>
      <div className="mt-5 empty:hidden">
        {thinking}
        {problem}
      </div>
      <div ref={endRef} />
    </Sheet>
  );
}
