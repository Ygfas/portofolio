"use client";
import Image from "next/image";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import Navbar from "@/components/layouts/navbar";
import Hero from "@/components/layouts/hero";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <Hero />
    </>
  );
}
