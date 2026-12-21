import Link from "next/link";

export const Header = () => (
  <nav>
    <Link className="brand" href="#">
      read<span>4</span>me
    </Link>
    <span className="nav-note">Research, made visible.</span>
    <Link className="pill" href="#how">
      How it works <b>↗</b>
    </Link>
  </nav>
);
