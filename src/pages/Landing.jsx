import LiveBackground from "@/components/ui/LiveBackground.jsx";
import Navbar from "@/landing/Navbar.jsx";
import Hero from "@/landing/Hero.jsx";
import Story from "@/landing/Story.jsx";
import Features from "@/landing/Features.jsx";
import StatsLine from "@/landing/StatsLine.jsx";
import Faq from "@/landing/Faq.jsx";
import FinalCta from "@/landing/FinalCta.jsx";
import Footer from "@/landing/Footer.jsx";
import usePageTitle from "@/lib/usePageTitle.js";

export default function Landing() {
  usePageTitle("");
  return (
    <div className="relative isolate">
      {/* h-lvh keeps the canvas the same size when a phone's address bar slides in and out */}
      <LiveBackground className="fixed inset-x-0 top-0 -z-10 h-lvh w-full" />
      <Navbar />
      <main>
        <Hero />
        <Story />
        <Features />
        <StatsLine />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
