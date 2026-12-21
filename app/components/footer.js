import Link from "next/link";

export const Footer = () => (
  <footer>
    <Link className="brand" href="#">
      read<span>4</span>me
    </Link>
    <span>Made for curious readers. Not a substitute for the paper.</span>
  </footer>
);
