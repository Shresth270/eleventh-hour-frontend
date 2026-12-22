import { LogoMark } from "@/components/ui/Logo.jsx";

// Full-page loading screen: the logo with its long hand turning.
//   text   what is happening (default "Loading...")
export default function LoadingScreen(props) {
  return (
    <div className="grid min-h-svh place-items-center" role="status">
      <div className="flex flex-col items-center gap-4">
        <LogoMark size={64} spin={true} calm={true} />
        <p className="text-sm text-muted">{props.text || "Loading..."}</p>
      </div>
    </div>
  );
}
