import { useAuth } from "@/context/AuthContext.jsx";
import Button from "@/components/ui/Button.jsx";
import { LogoMark } from "@/components/ui/Logo.jsx";
import usePageTitle from "@/lib/usePageTitle.js";

// For an address that doesn't exist.
//   inside   true = shown inside the app, next to the menu (then it doesn't fill the whole screen)
export default function NotFound(props) {
  usePageTitle("Page not found");
  var auth = useAuth();

  var button = <Button to="/">Go to the front page</Button>;
  if (auth.user) {
    button = <Button to="/app/feed">Go to your feed</Button>;
  }

  var message = (
    <div className="flex max-w-sm flex-col items-center text-center">
      <LogoMark size={88} />
      <h1 className="mt-7 font-display text-3xl font-semibold">This page is not here</h1>
      <p className="mt-2 mb-7 text-muted">The link may be old, or a letter in it is wrong.</p>
      {button}
    </div>
  );

  if (props.inside) {
    return <div className="grid min-h-[60svh] place-items-center">{message}</div>;
  }
  return <main className="grid min-h-svh place-items-center px-6">{message}</main>;
}
