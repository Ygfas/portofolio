import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import SideNav from "@/components/SideNav";
import FloatingNav from "@/components/FloatingNav";
import Scene from "@/components/scene/Scene";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata = {
  title: "YGFAS — Interface & Motion",
  description:
    "Portfolio frontend: antarmuka, gerakan, dan detail yang bisa dipertanggungjawabkan.",
  openGraph: {
    title: "YGFAS — Interface & Motion",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`dark ${geistSans.variable} ${geistMono.variable} ${instrument.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* tema disetel sebelum paint supaya tidak ada kedip; default gelap */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme")||"dark";document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <SmoothScroll />
        <Scene />
        <SideNav />
        <FloatingNav />
        <div className="relative z-0">{children}</div>
      </body>
    </html>
  );
}
