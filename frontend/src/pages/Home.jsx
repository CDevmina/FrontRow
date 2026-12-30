import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { FaChevronLeft, FaChevronRight, FaStar } from "react-icons/fa";
import PropTypes from "prop-types";
import { getMovies } from "../utils/apiService";
import SeatMap, { SeatLegend } from "../components/SeatMap";

const SLIDE_MS = 7000;
const ease = [0.22, 1, 0.36, 1];

function Hero({ movies }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = useMemo(() => movies.slice(0, 4), [movies]);
  const movie = slides[index];

  // Warm the cache with the other backdrops so each slide is ready before
  // its turn instead of fading in half-loaded.
  useEffect(() => {
    slides.slice(1).forEach((m) => {
      const img = new Image();
      img.decoding = "async";
      img.src = m.wideBanner;
    });
  }, [slides]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, paused, slides.length]);

  if (!movie) {
    return <div className="h-[88vh] min-h-[560px] animate-pulse bg-velvet-800" />;
  }

  return (
    <section
      className="grain relative h-[88vh] min-h-[560px] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Now showing"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={movie._id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        >
          {/* Slow push-in on each backdrop */}
          <motion.img
            src={movie.wideBanner}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover"
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: SLIDE_MS / 1000 + 1.5, ease: "linear" }}
          />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-velvet-950/30" />
      <div className="absolute inset-0 bg-linear-to-t from-velvet-900 via-velvet-900/40 to-velvet-950/30" />
      <div className="absolute inset-0 bg-linear-to-r from-velvet-950/80 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-20 md:px-8 md:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie._id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.7, ease }}
            className="max-w-3xl"
          >
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-paper/80">
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-velvet-900">
                Now showing
              </span>
              <span>{movie.genre}</span>
              <span>{movie.duration} min</span>
              <span className="inline-flex items-center gap-1">
                <FaStar className="text-amber-400" /> {movie.rating}
              </span>
              <span className="rounded-sm border border-paper/30 px-1.5 text-xs">
                {movie.ageRating}
              </span>
            </p>
            <h1 className="mt-4 font-heading text-6xl font-black uppercase leading-[0.85] sm:text-8xl sm:leading-none lg:text-[9rem]">
              {movie.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-paper/80 md:text-lg">
              {movie.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/booking?movie=${encodeURIComponent(movie.title)}`}
                className="btn-primary"
              >
                Pick seats
              </Link>
              <Link to={`/movies/${movie._id}`} className="btn-ghost backdrop-blur-sm">
                About the film
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {slides.length > 1 && (
          <div className="mt-12 flex max-w-xl gap-3" role="tablist">
            {slides.map((m, i) => (
              <button
                key={m._id}
                role="tab"
                aria-selected={i === index}
                aria-label={m.title}
                onClick={() => setIndex(i)}
                className="group flex-1 text-left"
              >
                <span className="block h-1 overflow-hidden rounded-full bg-paper/20">
                  {i === index && (
                    <motion.span
                      key={`${index}-${paused}`}
                      className="block h-full origin-left bg-amber-400"
                      initial={{ scaleX: paused ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: paused ? 0 : SLIDE_MS / 1000, ease: "linear" }}
                    />
                  )}
                  {i < index && <span className="block h-full bg-paper/60" />}
                </span>
                <span
                  className={`mt-2 hidden truncate text-xs font-semibold sm:block ${
                    i === index ? "text-paper" : "text-paper/45 group-hover:text-paper/80"
                  }`}
                >
                  {m.title}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Poster({ movie }) {
  // Tilts towards the pointer like a card held in your hand
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 20 });

  return (
    <motion.li
      className="w-44 shrink-0 snap-start sm:w-56 lg:w-64"
      style={{ perspective: 900 }}
    >
      <Link
        to={`/movies/${movie._id}`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          x.set((e.clientX - r.left) / r.width - 0.5);
          y.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onMouseLeave={() => {
          x.set(0);
          y.set(0);
        }}
        className="group block"
      >
        <motion.div
          style={{ rotateX: rx, rotateY: ry }}
          className="relative aspect-2/3 overflow-hidden rounded-2xl bg-velvet-800 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]"
        >
          <img
            src={movie.tallBanner}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-velvet-950/90 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
          <span className="absolute bottom-3 left-3 translate-y-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-velvet-900 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
            See showtimes
          </span>
        </motion.div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <h3 className="font-sans text-base font-bold leading-snug tracking-normal">
            {movie.title}
          </h3>
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-sm text-paper/60">
            <FaStar className="text-amber-400" /> {movie.rating}
          </span>
        </div>
        <p className="text-sm text-paper/50">
          {movie.genre}, {movie.duration} min
        </p>
      </Link>
    </motion.li>
  );
}

const movieShape = PropTypes.shape({
  _id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  genre: PropTypes.string,
  duration: PropTypes.number,
  rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  ageRating: PropTypes.string,
  tallBanner: PropTypes.string,
  wideBanner: PropTypes.string,
});

Hero.propTypes = { movies: PropTypes.arrayOf(movieShape).isRequired };
Poster.propTypes = { movie: movieShape.isRequired };

function NowShowing({ movies }) {
  const rail = useRef(null);
  const scroll = (dir) =>
    rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 md:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-5xl font-black uppercase md:text-6xl">
            This week
          </h2>
          <p className="mt-1 text-paper/60">
            {movies.length} films, showing at two halls in Colombo.
          </p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => scroll(-1)} aria-label="Scroll left" className="grid h-11 w-11 place-items-center rounded-full border border-paper/20 transition hover:border-amber-400 hover:text-amber-400">
            <FaChevronLeft />
          </button>
          <button onClick={() => scroll(1)} aria-label="Scroll right" className="grid h-11 w-11 place-items-center rounded-full border border-paper/20 transition hover:border-amber-400 hover:text-amber-400">
            <FaChevronRight />
          </button>
        </div>
      </div>
      <ul
        ref={rail}
        className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-6 scrollbar-none md:-mx-8 md:px-8"
      >
        {movies.map((m) => (
          <Poster key={m._id} movie={m} />
        ))}
      </ul>
    </section>
  );
}

NowShowing.propTypes = { movies: PropTypes.arrayOf(movieShape).isRequired };

// A make-believe audience picks seats on a small map so visitors can see
// what the real seat picker does over Socket.IO without logging in.
function LiveSeatsDemo() {
  const seats = useMemo(
    () =>
      Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 14 }, (_, c) =>
          c === 3 || c === 10 ? null : `${String.fromCharCode(65 + r)}${c + 1}`,
        ),
      ),
    [],
  );
  const all = useMemo(() => seats.flat().filter(Boolean), [seats]);
  const [booked, setBooked] = useState(["C6", "C7", "D6", "D7", "D8", "A1", "A2", "F12", "F13"]);
  const [locked, setLocked] = useState([]);
  const [mine, setMine] = useState([]);
  const [feed, setFeed] = useState([]);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  // Keep the latest values in a ref so the timer can read them without
  // restarting every tick
  const state = useRef({ booked, locked, mine });
  state.current = { booked, locked, mine };

  useEffect(() => {
    if (!visible) return;
    const names = ["Nadia", "Kasun", "Priya", "Tom", "Ama", "Ravi"];
    const who = () => names[Math.floor(Math.random() * names.length)];
    const t = setInterval(() => {
      const { booked: b, locked: l, mine: m } = state.current;
      if (l.length > 1 && Math.random() < 0.45) {
        // A group that was holding seats pays for them
        const paid = l.slice(0, 2);
        setLocked(l.slice(2));
        setBooked(b.length > 30 ? [...b.slice(-10), ...paid] : [...b, ...paid]);
        setFeed((f) => [{ id: Date.now(), text: `${who()} paid for ${paid.join(" and ")}` }, ...f].slice(0, 3));
        return;
      }
      const free = all.filter((s) => !l.includes(s) && !m.includes(s) && !b.includes(s));
      const seat = free[Math.floor(Math.random() * free.length)];
      if (!seat) return;
      setLocked([...l, seat].slice(-6));
      setFeed((f) => [{ id: Date.now(), text: `${who()} is holding ${seat}` }, ...f].slice(0, 3));
    }, 1400);
    return () => clearInterval(t);
  }, [visible, all]);

  const toggle = (id) =>
    setMine((m) => (m.includes(id) ? m.filter((s) => s !== id) : m.length < 6 ? [...m, id] : m));

  return (
    <section ref={ref} className="mx-auto max-w-7xl px-4 pt-24 md:px-8">
      <div className="grid items-center gap-12 overflow-hidden rounded-[32px] border border-velvet-700 bg-velvet-800/60 p-6 md:p-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="font-heading text-5xl font-black uppercase leading-none md:text-6xl">
            Seats move while you look at them
          </h2>
          <p className="mt-5 leading-relaxed text-paper/70">
            Everyone choosing seats for the same showtime shares one live map.
            Pick a seat and it turns pink for everyone else straight away. It
            stays held for 5 minutes or until you pay, then it&apos;s sold or
            back on sale.
          </p>
          <p className="mt-4 text-sm text-paper/50">
            This one is a simulation. Click a few seats to join in.
          </p>
          <ul className="mt-6 h-24 space-y-1.5 text-sm" aria-live="polite">
            <AnimatePresence initial={false}>
              {feed.map((f) => (
                <motion.li
                  key={f.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-paper/70"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  {f.text}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
        <div className="space-y-6">
          <SeatMap
            seats={seats}
            selected={mine}
            locked={locked}
            booked={booked}
            onToggle={toggle}
            compact
            showLabels={false}
          />
          <SeatLegend />
        </div>
      </div>
    </section>
  );
}

const steps = [
  ["Choose a showtime", "Filter by film, hall and day. Every showtime lists its format and price."],
  ["Grab your seats", "Up to six. They're held for you for 5 minutes while you check out."],
  ["Check out", "Payment runs in demo mode: Pay Now confirms the booking and nothing is charged."],
  ["Show the QR code", "Your ticket lives under My tickets with a QR code for the door."],
];

function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 md:px-8">
      <h2 className="font-heading text-5xl font-black uppercase md:text-6xl">
        From couch to row C
      </h2>
      <ol className="mt-10 grid gap-px overflow-hidden rounded-[28px] bg-velvet-700 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([t, b], i) => (
          <motion.li
            key={t}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: i * 0.15, duration: 0.6 }}
            className="bg-velvet-900 p-7"
          >
            <span className="font-heading text-6xl font-black text-amber-400">{i + 1}</span>
            <h3 className="mt-3 font-sans text-lg font-bold tracking-normal">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-paper/60">{b}</p>
          </motion.li>
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Link to="/booking" className="btn-primary">
          Find a showtime
        </Link>
        <Link to="/login" className="text-sm font-semibold text-paper/70 underline-offset-4 hover:text-paper hover:underline">
          Or log in with the demo account
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    getMovies()
      .then(setMovies)
      .catch((e) => setError(e.message || "Couldn't load the film list."));
  }, []);

  return (
    <div>
      <Hero movies={movies} />
      {error && (
        <p className="mx-auto mt-10 max-w-7xl px-4 text-rose-400 md:px-8">
          The film list didn&apos;t load: {error}. Refresh to try again.
        </p>
      )}
      {movies.length > 0 && <NowShowing movies={movies} />}
      <LiveSeatsDemo />
      <HowItWorks />
    </div>
  );
}
