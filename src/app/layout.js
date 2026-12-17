import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import SideNav from "@/components/SideNav";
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
      className={`${geistSans.variable} ${geistMono.variable} ${instrument.variable} antialiased`}
    >
      <body>
        <SmoothScroll />
        <Scene />
        <SideNav />
        <div className="relative z-0">{children}</div>
      </body>
    </html>
  );
}
