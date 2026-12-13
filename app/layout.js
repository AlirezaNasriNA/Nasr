import "./tailwind.css";
import "./styles.css";

export const metadata = {
  metadataBase: new URL(
    "https://alirezanasrina.github.io/Nasr/"
  ),

  title: "Alireza Nasr | Full Stack & Django Developer",

  description:
    "Alireza Nasr is a full-stack web developer specializing in Python, Django, React, Next.js and scalable web applications. Explore projects, skills and professional services.",

  authors: [{ name: "Alireza Nasr" }],

  creator: "Alireza Nasr",

  alternates: {
    canonical: "https://alirezanasrina.github.io/Nasr/",
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: "/Nasr/assets/logo.png",
  },

  openGraph: {
    title: "Alireza Nasr | Full Stack & Django Developer",

    description:
      "Explore Alireza Nasr's portfolio, web development skills and projects.",

    url: "https://alirezanasrina.github.io/Nasr/",

    siteName: "Alireza Nasr Portfolio",

    locale: "en_US",

    type: "website",

    images: [
      {
        url: "https://alirezanasrina.github.io/Nasr/assets/aliimg.png",
        alt: "Alireza Nasr - Web Developer",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Alireza Nasr | Web Developer",

    description:
      "Full-stack web developer specializing in Django and Next.js.",

    images: [
      "https://alirezanasrina.github.io/Nasr/assets/aliimg.png",
    ],
  },
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1A112A",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;800;900&family=Rubik:wght@400;500;600;700;800&family=Zen+Antique+Soft&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="site-background min-h-screen overflow-x-hidden bg-ink font-sans text-white antialiased">{children}</body>
    </html>
  );
}
