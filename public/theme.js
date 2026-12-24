// Picks light or dark before the page is drawn, so there is no flash of the wrong colours.
// Saved choice first, otherwise the setting of the device. (src/context/ThemeContext.jsx does the rest.)
(function () {
  var theme = "";
  try {
    theme = localStorage.getItem("pt_theme") || "";
  } catch (err) {
    theme = "";
  }
  if (theme !== "light" && theme !== "dark") {
    theme = "dark";
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      theme = "light";
    }
  }
  document.documentElement.setAttribute("data-theme", theme);
})();
