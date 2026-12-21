import "./style.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "Read4Me — Research, made clear",
  description:
    "Turn research papers into clear, visual notes. Upload a paper and get concise cards that make the key ideas easier to understand.",
  applicationName: "Read4Me",
  openGraph: {
    title: "Read4Me — Research, made clear",
    description:
      "Turn research papers into clear, visual notes. Upload a paper and get concise cards that make the key ideas easier to understand.",
    siteName: "Read4Me",
    type: "website",
    images: [
      {
        url: "/read4me-social.png",
        width: 1731,
        height: 909,
        alt: "Read4Me — Research, made clear",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Read4Me — Research, made clear",
    description:
      "Turn research papers into clear, visual notes. Upload a paper and get concise cards that make the key ideas easier to understand.",
    images: ["/read4me-social.png"],
  },
};

const RootLayout = ({ children }) => (
  <html lang="en">
    <body>{children}</body>
  </html>
);

export default RootLayout;
