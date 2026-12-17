import type { Metadata } from "next";
import { Anton, Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const display = Anton({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const serif = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Muhammad Suleman Nagri — AI Engineer",
  description:
    "AI Engineer specializing in agentic AI, RAG and data intelligence. Business Intelligence developer based in Karachi, Pakistan.",
};

/* Every load starts at the top: no restored scroll position, and a section hash left in the
   address bar by the nav (#work, ...) is dropped instead of jumped to. */
const scrollTopScript =
  'try{history.scrollRestoration="manual";if(location.hash)history.replaceState(null,"",location.pathname+location.search);window.scrollTo(0,0);addEventListener("load",function(){window.scrollTo(0,0)})}catch(e){}';

const themeScript =
  'try{if(localStorage.getItem("theme")==="light"){var c=document.documentElement.classList;c.remove("dark");c.add("light")}}catch(e){}';

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme class is set before paint by the inline script below, so React must not
    // complain when it differs from the server render ("dark").
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Apply a saved light theme before first paint (no dark-to-light flash). See ThemeToggle. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Start at the top on every load and refresh. */}
        <script dangerouslySetInnerHTML={{ __html: scrollTopScript }} />
      </head>
      {/* Font variables sit on <body> so they override Tailwind's default
          --font-sans/--font-serif/--font-mono stacks declared on :root. */}
      <body
        className={`${display.variable} ${serif.variable} ${sans.variable} ${mono.variable} min-h-full flex flex-col font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
