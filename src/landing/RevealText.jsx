import { motion } from "motion/react";

// Shows a headline one word at a time: each word slides up out of a clipped line.
// The full sentence is also written once for screen readers, and the animated copy is hidden from them.
//   text   the sentence
//   delay  seconds to wait before the first word
export default function RevealText(props) {
  var words = props.text.split(" ");
  var delay = props.delay || 0;

  var pieces = [];
  for (var i = 0; i < words.length; i++) {
    pieces.push(
      <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-top">
        <motion.span
          className="inline-block"
          initial={{ y: "105%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: delay + i * 0.07 }}
        >
          {words[i]}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      </span>
    );
  }

  return (
    <>
      <span className="sr-only">{props.text}</span>
      <span aria-hidden="true">{pieces}</span>
    </>
  );
}
