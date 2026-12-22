import { createContext, useContext, useEffect, useState } from "react";

// Light or dark theme for the whole app.
//   var themeInfo = useTheme();
//   themeInfo.theme         "dark" or "light"
//   themeInfo.setTheme(t)   switch and remember the choice on this device
//   themeInfo.toggleTheme() switch to the other one
// Until the user picks one, the app follows the device setting.

var STORAGE_KEY = "pt_theme";
var BROWSER_BAR_COLOURS = { dark: "#0A0F1E", light: "#F4F6FB" };

var ThemeContext = createContext(null);

function readSavedTheme() {
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch (err) {
    // storage blocked: fall through
  }
  return "";
}

function deviceTheme() {
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", BROWSER_BAR_COLOURS[theme]);
  }
}

export function ThemeProvider(props) {
  var themeState = useState(function () {
    var current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") {
      return current;
    }
    return readSavedTheme() || deviceTheme();
  });
  var theme = themeState[0];
  var setThemeState = themeState[1];

  useEffect(
    function () {
      applyTheme(theme);
    },
    [theme]
  );

  // Follow the device setting while the user has not chosen a theme themselves
  useEffect(function () {
    if (!window.matchMedia) {
      return undefined;
    }
    var query = window.matchMedia("(prefers-color-scheme: light)");
    function onChange() {
      if (!readSavedTheme()) {
        var next = query.matches ? "light" : "dark";
        applyTheme(next);
        setThemeState(next);
      }
    }
    query.addEventListener("change", onChange);
    return function () {
      query.removeEventListener("change", onChange);
    };
  }, []);

  function setTheme(next) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (err) {
      // not saved, still switches for this visit
    }
    // Set the attribute right away (not only in the effect) so the theme switch animation
    // captures the new colours.
    applyTheme(next);
    setThemeState(next);
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  var value = { theme: theme, setTheme: setTheme, toggleTheme: toggleTheme };
  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
