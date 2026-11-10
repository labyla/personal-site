import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteExperience } from "../components/site-experience";

export const metadata: Metadata = {
  title: "labyla",
  description: "Личный сайт labyla.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body><SiteExperience>{children}</SiteExperience></body>
    </html>
  );
}
