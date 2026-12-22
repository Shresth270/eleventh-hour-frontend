import { Link } from "react-router-dom";
import Logo from "@/components/ui/Logo.jsx";

export default function Signup() {
  return (
    <div className="grid min-h-svh place-items-center px-4">
      <div className="w-full max-w-sm text-center">
        <Logo />
        <h1 className="mt-8 font-display text-2xl font-semibold">Create your account</h1>
        <p className="mt-2 text-muted">The signup form arrives in Phase 5.2.</p>
        <Link to="/" className="mt-6 inline-block text-sm text-signal-text hover:underline">
          Back to home
        </Link>
      </div>
    </div>
  );
}
