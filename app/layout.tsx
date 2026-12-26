import type { Metadata, Viewport } from "next";
import { inter, jetbrainsMono, fraunces } from "@/lib/fonts";
import { AccentProvider } from "@/components/AccentProvider";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Nav } from "@/components/Nav";
import { Watermark } from "@/components/Watermark";
import { stateToken, stateNodeId } from "@/lib/rollout";
import "./globals.css";

const SITE_URL = "https://ryanpolasky.com";
const OG_IMAGE = `${SITE_URL}/assets/images/site-preview.png`;
const OG_IMAGE_ALT =
  "Hero section for Ryan Polasky's personal site";
const SHORT_DESCRIPTION =
  "Software Engineer on Apple's Camera & Edits team. Backend systems, AI/LLM tooling, and developer productivity. UT Dallas '26.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ryan Polasky - Software Engineer",
  description:
    "Ryan Polasky - Software Engineer on Apple's Camera & Edits team. Backend systems, AI/LLM tooling, developer productivity. UT Dallas '26.",
  keywords: [
    "Ryan Polasky",
    "ryan polasky",
    "software engineer",
    "backend developer",
    "AI engineer",
    "LLM tooling",
    "Apple engineer",
    "Camera and Edits",
    "UT Dallas",
    "computer science",
    "devops",
    "python",
    "typescript",
  ],
  applicationName: "Ryan Polasky",
  authors: [{ name: "Ryan Polasky", url: SITE_URL }],
  creator: "Ryan Polasky",
  publisher: "Ryan Polasky",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    siteName: "Ryan Polasky",
    locale: "en_US",
    url: SITE_URL,
    title: "Ryan Polasky - Software Engineer",
    description: SHORT_DESCRIPTION,
    firstName: "Ryan",
    lastName: "Polasky",
    username: "ryanpolasky",
    images: [{ url: OG_IMAGE, alt: OG_IMAGE_ALT }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ryan Polasky - Software Engineer",
    description: SHORT_DESCRIPTION,
    images: [{ url: OG_IMAGE, alt: OG_IMAGE_ALT }],
  },
  appleWebApp: {
    capable: true,
    title: "Ryan Polasky",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#EEEEEF",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

// schema.org graph mirrored from original.html so search/social crawlers
// indexing either entrypoint get the same structured data.
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Ryan Polasky",
      givenName: "Ryan",
      familyName: "Polasky",
      alternateName: "ryan.polasky",
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/assets/images/my-avatar.webp`,
      email: "mailto:ryanpolasky@hotmail.com",
      jobTitle: "Software Engineer",
      description:
        "Software Engineer on Apple's Camera & Edits team, specializing in backend systems, AI/LLM tooling, test automation, and developer productivity. UT Dallas '26 graduate.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Cupertino",
        addressRegion: "CA",
        addressCountry: "US",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "The University of Texas at Dallas",
        url: "https://www.utdallas.edu/",
        sameAs: "https://en.wikipedia.org/wiki/University_of_Texas_at_Dallas",
      },
      worksFor: {
        "@type": "Organization",
        name: "Apple Inc.",
        url: "https://www.apple.com/",
        sameAs: "https://en.wikipedia.org/wiki/Apple_Inc.",
      },
      knowsAbout: [
        "Software Engineering",
        "Backend Development",
        "Artificial Intelligence",
        "Large Language Models",
        "Developer Tooling",
        "DevOps",
        "Test Automation",
        "CI/CD",
        "Python",
        "TypeScript",
        "Cloud Infrastructure",
      ],
      sameAs: [
        "https://www.linkedin.com/in/ryan-polasky/",
        "https://github.com/ryanpolasky",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "Ryan Polasky",
      alternateName: "ryan.polasky / runtime",
      description:
        "Personal site of Ryan Polasky - Software Engineer on Apple's Camera & Edits team, specializing in backend systems, AI/LLM tooling, and developer productivity.",
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      copyrightHolder: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      name: "Ryan Polasky - Software Engineer",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#person` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
      primaryImageOfPage: `${SITE_URL}/assets/images/my-avatar.webp`,
    },
    {
      "@type": "VideoGame",
      "@id": "https://crashdle.com/#game",
      name: "Crashdle",
      url: "https://crashdle.com/",
      description:
        "Daily 5-letter word puzzle paired with a live crash multiplier bonus round. Solve the word in six guesses, then optionally risk your winnings on a real-time crash game.",
      image: "https://crashdle.com/og.webp",
      genre: ["Word Game", "Puzzle", "Casual"],
      playMode: "SinglePlayer",
      gamePlatform: "Web Browser",
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "WebApplication",
      "@id": "https://ryplay.ryanpolasky.com/#app",
      name: "ryplay",
      alternateName: "ryplay - What Ryan Polasky Is Listening To",
      url: "https://ryplay.ryanpolasky.com/",
      description:
        "A live dashboard of what Ryan Polasky is listening to right now. An archived side project, powered by ListenBrainz.",
      image: "https://ryplay.ryanpolasky.com/og.webp",
      applicationCategory: "MultimediaApplication",
      applicationSubCategory: "Music Visualization",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "WebApplication",
      "@id": "https://ryme.md/#app",
      name: "RyMe.md",
      alternateName: "readme-ryvamper",
      url: "https://ryme.md/",
      description:
        "A browser-based generator for animated GitHub profile README banners. Pick a template, fill in your info, and export as SVG or GIF - entirely client-side.",
      image: "https://ryme.md/og.webp",
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "Profile README Generator",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "WebApplication",
      "@id": "https://rycord.dev/#app",
      name: "rycord",
      alternateName: "rycord - 3D Record Room",
      url: "https://rycord.dev/",
      description:
        "A cache-first 3D record room built from a personal Discogs collection. Pull records off a Kallax-style shelf, flip the jackets, and browse tracklists in a cozy bedroom scene.",
      image: "https://rycord.dev/og.webp",
      applicationCategory: "MultimediaApplication",
      applicationSubCategory: "Record Collection Visualizer",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "WebApplication",
      "@id": "https://status.ryanpolasky.com/#app",
      name: "WRLT",
      alternateName: "What's Ryan Up To?",
      url: "https://status.ryanpolasky.com/",
      description:
        "A live personal dashboard with mini-games, an in-app economy, and a desktop-style UI in the browser.",
      image: "https://status.ryanpolasky.com/og.webp",
      applicationCategory: "LifestyleApplication",
      applicationSubCategory: "Personal Dashboard",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "WebApplication",
      "@id": "https://tryad.net/#app",
      name: "tryad",
      alternateName: "tryad - chord progression generator",
      url: "https://tryad.net/",
      description:
        "A music-theory-aware chord progression generator. Pick a key, scale, and mood - get progressions with secondary dominants, modal interchange, voice leading, piano + guitar visualizer, drums, and MIDI export. Runs entirely in the browser.",
      image: "https://tryad.net/og.webp",
      applicationCategory: "MultimediaApplication",
      applicationSubCategory: "Chord Progression Generator",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": "https://ryanpolasky.com/#person" },
      author: { "@id": "https://ryanpolasky.com/#person" },
      publisher: { "@id": "https://ryanpolasky.com/#person" },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "VideoGame",
      "@id": "https://wikiryvals.com/#game",
      name: "WikiRyvals",
      alternateName: "WikiRyvals - ranked Wikiracing",
      url: "https://wikiryvals.com/",
      description:
        "Ranked, competitive Wikiracing played as a Chrome extension on live Wikipedia. Race article to article using only links - fewest clicks wins. Play 1v1 or 2v2, climb a skill-based ladder with seasons, and find your Ryval.",
      image: "https://wikiryvals.com/og.webp",
      genre: ["Trivia", "Puzzle", "Competitive"],
      playMode: ["SinglePlayer", "MultiPlayer"],
      gamePlatform: ["Web Browser", "Google Chrome"],
      applicationCategory: "GameApplication",
      operatingSystem: "Chrome",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "VideoGame",
      "@id": "https://feltarcana.app/#game",
      name: "Felt Arcana",
      alternateName: "Wizard Pool",
      url: "https://feltarcana.app/",
      description:
        "Nine-ball for wizards. Pot balls, cast spells and survive the Ritual with up to four players. Free in your browser or as a Discord Activity, no download.",
      image: "https://feltarcana.app/og.png",
      genre: ["Sports", "Pool", "Billiards", "Party"],
      playMode: ["MultiPlayer", "SinglePlayer"],
      gamePlatform: ["Web Browser", "Discord Activity"],
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "VideoGame",
      "@id": "https://marralhinha.app/#game",
      name: "Marralhinha Online",
      alternateName: "Marralhinha",
      url: "https://marralhinha.app/",
      description:
        "The traditional marble board game from Terceira, Açores, online. Race your marbles around a 3D board, capture your opponents', and take the shortcut through the center. Play with friends or bots, in 2v2 teams, on one device, or inside Discord.",
      image: "https://marralhinha.app/og-image.jpg",
      genre: ["Board Game", "Strategy", "Casual"],
      playMode: ["SinglePlayer", "MultiPlayer", "CoOp"],
      gamePlatform: ["Web Browser", "Progressive Web App", "Discord Activity"],
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      inLanguage: ["en", "pt"],
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "VideoGame",
      "@id": "https://epsteindle.org/#game",
      name: "Epsteindle",
      alternateName: "Epsteindle - Daily Declassification Word Game",
      url: "https://epsteindle.org/",
      description:
        "Daily word deduction game built from real pages of the DOJ Epstein release. Petition each black redaction bar in six guesses to declassify the concealed word in place. New public record every day.",
      image: "https://epsteindle.org/og.webp",
      genre: ["Word Game", "Puzzle", "Satire", "Casual"],
      playMode: "SinglePlayer",
      gamePlatform: "Web Browser",
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://apps.ryanpolasky.com/#website",
      name: "RyApps",
      alternateName: "RyApps - At home on Windows",
      url: "https://apps.ryanpolasky.com/",
      description: "Free, open-source Windows apps by Ryan Polasky.",
      image: "https://apps.ryanpolasky.com/og.png",
      inLanguage: "en",
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://apps.ryanpolasky.com/#ryhome",
      name: "RyHome",
      alternateName: "RyHome for Windows",
      url: "https://apps.ryanpolasky.com/#ryhome",
      downloadUrl: "https://github.com/ryanpolasky/RyHome/releases/latest",
      codeRepository: "https://github.com/ryanpolasky/RyHome",
      description:
        "A native Windows app for your Matter smart home with a built-in Matter controller. Control lights, groups, scenes, plugs, switches, locks, blinds, fans, thermostats, and sensors directly over your local network alongside Apple Home, Google Home, or Alexa.",
      image: "https://apps.ryanpolasky.com/shots/ryhome-home.webp",
      applicationCategory: "LifestyleApplication",
      applicationSubCategory: "Smart Home Controller",
      operatingSystem: "Windows 10, Windows 11",
      inLanguage: "en",
      isPartOf: { "@id": "https://apps.ryanpolasky.com/#website" },
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://apps.ryanpolasky.com/#rymessage",
      name: "RyMessage",
      alternateName: "RyMessage for Windows",
      url: "https://apps.ryanpolasky.com/#rymessage",
      downloadUrl: "https://github.com/ryanpolasky/RyMessage/releases/latest",
      codeRepository: "https://github.com/ryanpolasky/RyMessage",
      description:
        "A native Windows client for iMessage and SMS backed by a lightweight companion server on macOS. Includes floating desktop notifications, reactions, threaded replies, live message edits and unsends, media attachments, and custom notification sounds.",
      image: "https://apps.ryanpolasky.com/shots/rymessage-chat.webp",
      applicationCategory: "CommunicationApplication",
      applicationSubCategory: "Messaging Client",
      operatingSystem: "Windows 10, Windows 11",
      inLanguage: "en",
      isPartOf: { "@id": "https://apps.ryanpolasky.com/#website" },
      creator: { "@id": `${SITE_URL}/#person` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
  ],
};

// root layout wires global fonts, smooth scrolling, nav, and temporary mobile fallback.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
              var A=[{n:'cobalt',b:'#2D2BC8',w:'#4A48E4',s:'#C5C4F2'},{n:'ember',b:'#FF5A36',w:'#FF7A56',s:'#FCD0BE'},{n:'plasma',b:'#D6189E',w:'#F23BB7',s:'#F8C5E5'},{n:'iris',b:'#7A2DEE',w:'#9054F6',s:'#DCC9FA'},{n:'monstera',b:'#0FA968',w:'#23C781',s:'#BBE9D2'},{n:'pollen',b:'#E0A60E',w:'#F2BD33',s:'#F4E2A6'},{n:'lagoon',b:'#1E7A8E',w:'#2C9AB0',s:'#B6D9E1'}];
              var i=Math.floor(Math.random()*A.length);var a=A[i];window.__bootAccentIndex=i;
              var r=document.documentElement;
              r.style.setProperty('--color-accent',a.b);r.style.setProperty('--color-accent-warm',a.w);r.style.setProperty('--color-accent-soft',a.s);r.setAttribute('data-accent',a.n);
              var h=location.hash;var L={about:'about',experience:'experience',projects:'projects',contact:'contact',hero:'ryan',main:'ryan'};var label='ryan';
              if(h&&h!=='#'){var key=h.slice(1).toLowerCase();label=L[key]||h.slice(1);window.__bootHash=h;history.replaceState(null,'',location.pathname+location.search);}
              var st=document.createElement('style');
              st.textContent='@keyframes rp-dot{0%,70%,100%{opacity:0.25}35%{opacity:1}}';
              document.head.appendChild(st);
              var d=document.createElement('div');d.id='__boot-curtain';
              d.style.cssText='position:fixed;inset:0;background:'+a.b+';z-index:250;transform:translate3d(0,0,0);transition:transform 620ms cubic-bezier(0.83,0,0.17,1);will-change:transform;display:flex;align-items:center;justify-content:center;overflow:hidden';
              var s=document.createElement('div');
              s.style.cssText="font-family:var(--font-display),'Times New Roman',serif;font-style:italic;font-weight:400;font-size:clamp(3.5rem,12vw,10rem);line-height:1;letter-spacing:-0.02em;color:#fff;font-variation-settings:'opsz' 144,'SOFT' 80,'WONK' 1;opacity:0;transition:opacity 360ms ease 80ms;white-space:nowrap";
              var w=document.createElement('span');w.textContent=label;s.appendChild(w);
              var mkdot=function(delay){var dt=document.createElement('span');dt.textContent='.';dt.style.cssText='opacity:0.25;animation:rp-dot 1.3s ease-in-out '+delay+' infinite';return dt;};
              s.appendChild(mkdot('0s'));s.appendChild(mkdot('0.18s'));s.appendChild(mkdot('0.36s'));
              d.appendChild(s);
              (document.body||document.documentElement).appendChild(d);
              requestAnimationFrame(function(){s.style.opacity='1';});
            }catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="grain" suppressHydrationWarning>
        <AccentProvider>
          <SmoothScrollProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-[var(--color-text)] focus:px-3 focus:py-2 focus:text-[var(--color-bg)]"
            >
              skip to content
            </a>
            <Nav />
            {children}
          </SmoothScrollProvider>
        </AccentProvider>
        <Watermark />
        <span
          id={stateNodeId()}
          aria-hidden
          suppressHydrationWarning
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            margin: -1,
            padding: 0,
            border: 0,
            overflow: "hidden",
            clip: "rect(0 0 0 0)",
            whiteSpace: "nowrap",
          }}
        >
          {stateToken()}
        </span>
      </body>
    </html>
  );
}
