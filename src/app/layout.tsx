import type { Metadata } from "next";
import { getDisplay, getI18n } from "@/lib/i18n-server";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Department of New and Renewable Energy, Government of Goa",
    template: "%s | Department of New and Renewable Energy, Goa",
  },
  description:
    "Official portal of the Department of New and Renewable Energy, Government of Goa — schemes, subsidies, notifications, and citizen services.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { textSize, highContrast } = await getDisplay();
  return (
    <html
      lang={(await getI18n()).lang}
      data-contrast={highContrast ? "high" : undefined}
      style={textSize === 100 ? undefined : { fontSize: `${textSize}%` }}
    >
      <body className="min-h-screen bg-background font-sans antialiased">{children}</body>
    </html>
  );
}
