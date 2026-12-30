import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { FaStar } from "react-icons/fa";
import { getMovies } from "../utils/apiService";

const ALL = "all";

// Showtimes are in Colombo time, so "today" is too, wherever the visitor is.
const todayInColombo = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });

const dayLabel = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  const diff = Math.round((d - new Date(`${todayInColombo()}T00:00:00`)) / 86400000);
  return {
    top: diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : d.toLocaleDateString(undefined, { weekday: "short" }),
    num: d.getDate(),
    month: d.toLocaleDateString(undefined, { month: "short" }),
  };
};

function Chip({ active, onClick, children, layoutId }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? "text-velvet-900" : "text-paper/70 hover:text-paper"
      }`}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 rounded-full bg-amber-400"
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}

Chip.propTypes = {
  active: PropTypes.bool,
  onClick: PropTypes.func,
  children: PropTypes.node,
  layoutId: PropTypes.string,
};

export default function Booking() {
  const location = useLocation();
  const navigate = useNavigate();
  const movieQuery = new URLSearchParams(location.search).get("movie");

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [movie, setMovie] = useState(movieQuery || ALL);
  const [hall, setHall] = useState(ALL);
  const [date, setDate] = useState(null);

  useEffect(() => {
    getMovies()
      .then(setMovies)
      .catch((e) => setError(e.message || "Couldn't load showtimes."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (movieQuery) setMovie(movieQuery);
  }, [movieQuery]);

  const dates = useMemo(() => {
    const all = movies.flatMap((m) =>
      m.cinemas.flatMap((c) => c.formats.flatMap((f) => f.showtimes.map((t) => t.date))),
    );
    const today = todayInColombo();
    return [...new Set(all)].filter((d) => d >= today).sort();
  }, [movies]);

  const halls = useMemo(
    () => [...new Set(movies.flatMap((m) => m.cinemas.map((c) => c.name)))],
    [movies],
  );

  // Default to the first day that has shows
  const day = date ?? dates[0];

  const rows = movies
    .filter((m) => movie === ALL || m.title === movie)
    .map((m) => ({
      ...m,
      cinemas: m.cinemas
        .filter((c) => hall === ALL || c.name === hall)
        .map((c) => ({
          ...c,
          formats: c.formats
            .map((f) => ({ ...f, showtimes: f.showtimes.filter((t) => t.date === day) }))
            .filter((f) => f.showtimes.length),
        }))
        .filter((c) => c.formats.length),
    }))
    .filter((m) => m.cinemas.length);

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      <h1 className="font-heading text-6xl font-black uppercase leading-none md:text-8xl">
        Showtimes
      </h1>
      <p className="mt-3 text-paper/60">
        Pick a day and a time. Seats are chosen on the next screen.
      </p>

      {/* Day strip */}
      <div className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-none" role="tablist" aria-label="Day">
        {dates.map((d) => {
          const l = dayLabel(d);
          const active = d === day;
          return (
            <button
              key={d}
              role="tab"
              aria-selected={active}
              onClick={() => setDate(d)}
              className={`relative flex w-20 shrink-0 flex-col items-center rounded-2xl border py-3 transition ${
                active ? "border-amber-400 text-velvet-900" : "border-velvet-600 text-paper/70 hover:border-paper/40"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="day"
                  className="absolute inset-0 rounded-2xl bg-amber-400"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative text-xs font-semibold">{l.top}</span>
              <span className="relative font-heading text-4xl font-black leading-none">{l.num}</span>
              <span className="relative text-xs">{l.month}</span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 border-b border-velvet-700 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex overflow-x-auto px-4 scrollbar-none">
          <Chip layoutId="film" active={movie === ALL} onClick={() => setMovie(ALL)}>
            All films
          </Chip>
          {movies.map((m) => (
            <Chip key={m._id} layoutId="film" active={movie === m.title} onClick={() => setMovie(m.title)}>
              {m.title}
            </Chip>
          ))}
        </div>
        <div className="flex">
          <Chip layoutId="hall" active={hall === ALL} onClick={() => setHall(ALL)}>
            Both halls
          </Chip>
          {halls.map((h) => (
            <Chip key={h} layoutId="hall" active={hall === h} onClick={() => setHall(h)}>
              {h}
            </Chip>
          ))}
        </div>
      </div>

      {loading && (
        <div className="mt-8 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-3xl bg-velvet-800" />
          ))}
        </div>
      )}
      {error && <p className="mt-8 text-rose-400">Showtimes didn&apos;t load: {error}</p>}

      <LayoutGroup>
        <ul className="mt-8 space-y-4">
          <AnimatePresence mode="popLayout">
            {rows.map((m) => (
              <motion.li
                key={m._id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 300, damping: 32 }}
                className="grid gap-5 rounded-3xl border border-velvet-700 bg-velvet-800/50 p-4 sm:grid-cols-[120px_1fr] sm:p-5"
              >
                <Link to={`/movies/${m._id}`} className="hidden sm:block">
                  <img src={m.tallBanner} alt="" loading="lazy" decoding="async" className="aspect-2/3 w-full rounded-xl object-cover" />
                </Link>
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="font-heading text-4xl font-black uppercase">{m.title}</h2>
                    <span className="text-sm text-paper/55">
                      {m.genre}, {m.duration} min, {m.ageRating}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm text-paper/55">
                      <FaStar className="text-amber-400" /> {m.rating}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {m.cinemas.map((c) =>
                      c.formats.map((f) => (
                        <div key={c.name + f.type}>
                          <p className="text-xs font-semibold text-paper/50">
                            {c.name}, {f.type}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {f.showtimes.map((t) => (
                              <button
                                key={t.showtimeId}
                                onClick={() => navigate(`/seats?showtimeId=${encodeURIComponent(t.showtimeId)}`)}
                                className="rounded-xl border border-velvet-600 px-3.5 py-2 text-sm font-bold tabular-nums transition hover:-translate-y-0.5 hover:border-amber-400 hover:text-amber-400"
                              >
                                {t.time.replace(/(AM|PM)$/, " $1")}
                              </button>
                            ))}
                          </div>
                        </div>
                      )),
                    )}
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </LayoutGroup>

      {!loading && !error && rows.length === 0 && (
        <div className="mt-10 rounded-3xl border border-dashed border-velvet-600 p-10 text-center">
          <p className="font-semibold">Nothing showing for that combination.</p>
          <button
            onClick={() => {
              setMovie(ALL);
              setHall(ALL);
            }}
            className="btn-ghost mt-4"
          >
            Show every film and hall
          </button>
        </div>
      )}
    </div>
  );
}
