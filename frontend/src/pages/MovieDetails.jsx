import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { FaStar } from "react-icons/fa";
import { getMovieById } from "../utils/apiService";
import LoadingScreen from "../components/LoadingScreen";

const ease = [0.22, 1, 0.36, 1];

const MovieDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    getMovieById(id)
      .then(setMovie)
      .catch((e) => setError(e.message || "Couldn't load this film."));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-32 text-center">
        <p className="text-rose-400">{error}</p>
        <Link to="/movies" className="btn-ghost mt-6">
          Back to all films
        </Link>
      </div>
    );
  }
  if (!movie) return <LoadingScreen />;

  const halls = movie.cinemas?.map((c) => c.name) ?? [];
  const formats = [...new Set(movie.cinemas?.flatMap((c) => c.formats.map((f) => f.type)) ?? [])];
  const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : null;

  return (
    <div>
      <section className="grain relative min-h-[92vh] overflow-hidden">
        <motion.img
          src={movie.wideBanner || movie.tallBanner}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease }}
        />
        <div className="absolute inset-0 bg-velvet-950/55" />
        <div className="absolute inset-0 bg-linear-to-t from-velvet-900 via-velvet-900/60 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-r from-velvet-950/90 via-velvet-950/40 to-transparent" />

        <div className="relative mx-auto grid min-h-[92vh] max-w-7xl items-end gap-10 px-4 pb-16 pt-32 md:grid-cols-[260px_1fr] md:px-8">
          <motion.img
            src={movie.tallBanner}
            alt={`${movie.title} poster`}
            initial={{ opacity: 0, y: 40, rotate: -3 }}
            animate={{ opacity: 1, y: 0, rotate: -2 }}
            transition={{ duration: 0.9, delay: 0.2, ease }}
            className="hidden aspect-2/3 w-full rounded-2xl object-cover shadow-[0_40px_80px_-30px_rgba(0,0,0,1)] md:block"
          />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
          >
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-paper/80">
              <span>{movie.genre}</span>
              {year && <span>{year}</span>}
              <span>{movie.duration} min</span>
              <span className="rounded-sm border border-paper/30 px-1.5 text-xs">{movie.ageRating}</span>
              <span className="inline-flex items-center gap-1">
                <FaStar className="text-amber-400" /> {movie.rating} / 10
              </span>
            </p>
            <h1 className="mt-3 font-heading text-6xl font-black uppercase leading-[0.85] sm:text-8xl sm:leading-none lg:text-9xl">
              {movie.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/80">{movie.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                className="btn-primary"
                onClick={() => navigate(`/booking?movie=${encodeURIComponent(movie.title)}`)}
              >
                See showtimes
              </button>
              <Link to="/movies" className="btn-ghost">
                All films
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pt-6 md:grid-cols-3 md:px-8">
        <div>
          <h2 className="font-sans text-sm font-bold tracking-normal text-paper/50">Director</h2>
          <p className="mt-2 text-lg font-semibold">{movie.director || "Not listed"}</p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-bold tracking-normal text-paper/50">Cast</h2>
          <ul className="mt-2 space-y-1 text-lg">
            {(movie.actors ?? []).map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-bold tracking-normal text-paper/50">Showing at</h2>
          <ul className="mt-2 space-y-1 text-lg">
            {halls.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-paper/50">{formats.join(", ")}</p>
        </div>
      </section>
    </div>
  );
};

export default MovieDetails;
