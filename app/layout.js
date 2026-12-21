import "./style.css";
export const metadata = {
  title: "read4me — Research, made visible",
  description: "Turn a research paper into five clear visual study cards.",
};
const RootLayout = ({ children }) => (
  <html lang="en">
    <body>{children}</body>
  </html>
);

export default RootLayout;
