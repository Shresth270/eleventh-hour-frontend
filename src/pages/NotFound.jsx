import Button from "@/components/ui/Button.jsx";

export default function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-4xl font-semibold">Page not found</h1>
        <p className="mt-3 text-muted">That address doesn't lead anywhere. Check the link or go back home.</p>
        <Button to="/" className="mt-6">
          Go to home
        </Button>
      </div>
    </div>
  );
}
