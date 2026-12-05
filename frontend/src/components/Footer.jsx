import { Link } from "react-router-dom";
import { FaGithub } from "react-icons/fa";
import Logo from "../assets/Logo/Logo.svg";

const Footer = () => (
  <footer className="mt-24 border-t border-velvet-700 bg-velvet-950">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.5fr_1fr_1fr] md:px-8">
      <div>
        <Link to="/" className="flex items-center gap-2">
          <img src={Logo} alt="" className="h-9" />
          <span className="font-heading text-2xl font-black uppercase">Front Row</span>
        </Link>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/60">
          A cinema booking demo. Pick a showtime, grab seats while other people
          watch them change in real time, and pay with a PayPal sandbox
          account. No real tickets, no real money.
        </p>
      </div>
      <nav aria-label="Site">
        <p className="text-sm font-bold">Browse</p>
        <ul className="mt-3 space-y-2 text-sm text-paper/60">
          <li><Link className="hover:text-amber-400" to="/movies">Movies</Link></li>
          <li><Link className="hover:text-amber-400" to="/booking">Showtimes</Link></li>
          <li><Link className="hover:text-amber-400" to="/aboutus">About</Link></li>
          <li><Link className="hover:text-amber-400" to="/contactus">Contact</Link></li>
        </ul>
      </nav>
      <nav aria-label="Account">
        <p className="text-sm font-bold">Your seats</p>
        <ul className="mt-3 space-y-2 text-sm text-paper/60">
          <li><Link className="hover:text-amber-400" to="/login">Log in</Link></li>
          <li><Link className="hover:text-amber-400" to="/register">Create an account</Link></li>
          <li><Link className="hover:text-amber-400" to="/tickets">My tickets</Link></li>
          <li>
            <a
              className="inline-flex items-center gap-2 hover:text-amber-400"
              href="https://github.com/CDevmina/FrontRow"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaGithub /> Source code
            </a>
          </li>
        </ul>
      </nav>
    </div>
    <p className="border-t border-velvet-700 px-4 py-5 text-center text-xs text-paper/40">
      © {new Date().getFullYear()} Front Row. Demo data resets every night. Film images from{" "}
      <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="underline hover:text-paper/70">
        TMDB
      </a>
      ; this product isn&apos;t endorsed or certified by TMDB.
    </p>
  </footer>
);

export default Footer;
