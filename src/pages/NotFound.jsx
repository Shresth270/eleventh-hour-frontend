import Button from "@/components/ui/Button.jsx";
import usePageTitle from "@/lib/usePageTitle.js";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <div className="grid min-h-svh place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-4xl font-semibold">Page not found</h1>
        <p className="mt-3 text-muted">There is nothing at this address. Check the link, or go back home.</p>
        <Button to="/" className="mt-6">
          Go to home
        </Button>
      </div>
    </div>
  );
}
