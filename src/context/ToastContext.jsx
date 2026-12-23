import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

// Small messages at the bottom of the screen that go away by themselves.
//   var showToast = useToast();
//   showToast("Your password is changed.");

var SHOW_FOR_MS = 5000;

var ToastContext = createContext(null);

export function ToastProvider(props) {
  var toastState = useState(null);
  var toast = toastState[0];
  var setToast = toastState[1];

  function showToast(text) {
    // The id makes a second message with the same words show up again
    setToast({ id: Date.now(), text: text });
  }

  useEffect(
    function () {
      if (!toast) {
        return undefined;
      }
      var timer = setTimeout(function () {
        setToast(null);
      }, SHOW_FOR_MS);
      return function () {
        clearTimeout(timer);
      };
    },
    [toast]
  );

  var bubble = null;
  if (toast) {
    bubble = (
      <motion.p
        key={toast.id}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="max-w-md rounded-2xl border border-line bg-panel-hi px-5 py-3.5 text-sm font-medium shadow-card"
      >
        {toast.text}
      </motion.p>
    );
  }

  return (
    <ToastContext.Provider value={showToast}>
      {props.children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8"
      >
        <AnimatePresence mode="popLayout">{bubble}</AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
