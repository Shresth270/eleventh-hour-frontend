// The first thing the Tab key reaches: jumps over the menu, straight to the page.
// You see it only while it has the keyboard focus. The page needs <main id="page" tabIndex={-1}>.
export default function SkipLink() {
  function handleClick(event) {
    event.preventDefault();
    document.getElementById("page").focus();
  }

  return (
    <a
      href="#page"
      onClick={handleClick}
      className="sr-only rounded-xl bg-signal font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5"
    >
      Skip the menu
    </a>
  );
}
