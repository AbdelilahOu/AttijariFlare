import Seo from "~/components/seo";
import { useSession } from "~/lib/auth-client";

import { Comparison } from "./comparison";
import { DESCRIPTION, landingJsonLd } from "./content";
import { Hero } from "./hero";
import { ClosingCall, Faq, Features, HowItWorks, Joke, Privacy } from "./sections";
import { SiteFooter } from "./site-footer";

export default function LandingPage() {
  const session = useSession();
  const signedIn = () => !session().isPending && !!session().data;

  return (
    <>
      <Seo
        title="AttijariFlare: personal finance app for Morocco, from your Attijariwafa bank PDF statement"
        description={DESCRIPTION}
        path="/"
      />
      <script type="application/ld+json" innerHTML={landingJsonLd()} />

      <div class="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <Hero signedIn={signedIn()} />
        <Joke />
        <HowItWorks />
        <Features />
        <Comparison />
        <Privacy />
        <Faq />
        <ClosingCall signedIn={signedIn()} />
      </div>
      <SiteFooter />
    </>
  );
}
