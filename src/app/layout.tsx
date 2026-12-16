import type { Metadata, Viewport } from "next";
import { RestaurantPageLoader } from "@/components/ui/restaurant-page-loader";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Restaurant reservations", template: "%s · Restaurant reservations" },
  description: "Restaurant details and reservations.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const themeScript = `
  (function () {
    try {
      const savedTheme = localStorage.getItem('restaurant-theme');
      const nextTheme = savedTheme === 'dark' || savedTheme === 'light'
        ? savedTheme
        : 'light';
      document.documentElement.setAttribute('data-theme', nextTheme);
      document.documentElement.style.colorScheme = nextTheme;
    } catch (error) {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.style.colorScheme = 'light';
    }
    window.setTimeout(function () {
      const loader = document.getElementById('restaurant-page-loader');
      if (loader) loader.classList.add('restaurant-page-loader--expired');
    }, 8000);
  })();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <RestaurantPageLoader />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
