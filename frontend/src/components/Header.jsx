import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { FaBars, FaChevronDown, FaTimes } from "react-icons/fa";
import Logo from "../assets/Logo/Logo.svg";
import AuthContext from "../context/AuthContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/movies", label: "Movies" },
  { to: "/booking", label: "Showtimes" },
  { to: "/aboutus", label: "About" },
];

const Header = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const isActive = (l) =>
    l.end ? location.pathname === l.to : location.pathname.startsWith(l.to);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? "bg-velvet-900/85 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
          : "bg-gradient-to-b from-velvet-950/80 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 md:h-20 md:px-8">
        <Link to="/" className="flex items-center gap-2" aria-label="Front Row home">
          <img src={Logo} alt="" className="h-9 w-auto md:h-10" />
          <span className="font-heading text-2xl font-black uppercase tracking-wide">
            Front Row
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className="relative px-3 py-2 text-sm font-semibold text-paper/70 transition hover:text-paper"
            >
              <span className={isActive(l) ? "text-paper" : ""}>{l.label}</span>
              {isActive(l) && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-amber-400"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <div ref={menuRef} className="relative">
              <button
                onClick={() => setMenu((m) => !m)}
                aria-expanded={menu}
                className="flex items-center gap-2 rounded-full border border-paper/15 py-1.5 pl-1.5 pr-3 text-sm font-semibold transition hover:border-paper/40"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-xs font-bold text-velvet-900">
                  {(user.firstName || "U").slice(0, 1).toUpperCase()}
                </span>
                {user.firstName || "Account"}
                <FaChevronDown
                  className={`h-3 w-3 transition ${menu ? "rotate-180" : ""}`}
                />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 origin-top-right overflow-hidden rounded-2xl border border-velvet-600 bg-velvet-800 py-1.5 shadow-2xl"
                  >
                    <Link to="/tickets" className="block px-4 py-2 text-sm hover:bg-velvet-700">
                      My tickets
                    </Link>
                    <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-velvet-700">
                      Profile
                    </Link>
                    <button
                      onClick={() => logout()}
                      className="block w-full px-4 py-2 text-left text-sm text-rose-400 hover:bg-velvet-700"
                    >
                      Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="text-sm font-semibold text-paper/80 hover:text-paper">
              Log in
            </Link>
          )}
          <Link to="/booking" className="btn-primary !px-5 !py-2.5">
            Book tickets
          </Link>
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          className="ml-auto grid h-10 w-10 place-items-center rounded-full text-xl md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden md:hidden"
          >
            <ul className="space-y-1 px-4 pb-6">
              {links.map((l, i) => (
                <motion.li
                  key={l.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                >
                  <NavLink
                    to={l.to}
                    className={`block py-2 font-heading text-4xl font-black uppercase ${
                      isActive(l) ? "text-amber-400" : "text-paper"
                    }`}
                  >
                    {l.label}
                  </NavLink>
                </motion.li>
              ))}
              <li className="flex gap-3 pt-4">
                {isAuthenticated && user ? (
                  <>
                    <Link to="/tickets" className="btn-ghost flex-1">
                      My tickets
                    </Link>
                    <button onClick={() => logout()} className="btn-ghost flex-1">
                      Log out
                    </button>
                  </>
                ) : (
                  <Link to="/login" className="btn-ghost flex-1">
                    Log in
                  </Link>
                )}
                <Link to="/booking" className="btn-primary flex-1">
                  Book tickets
                </Link>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
