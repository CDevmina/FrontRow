import { useEffect, useState } from "react";
import { motion } from "motion/react";
import MovieCard from "../components/MovieCard";
import { getMovies } from "../utils/apiService";

export default function Movies() {
  const [movies, setMovies] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getMovies()
      .then(setMovies)
      .catch((e) => setError(e.message || "Couldn't load the film list."));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      <h1 className="font-heading text-6xl font-black uppercase leading-none md:text-8xl">
        Now showing
      </h1>
      <p className="mt-3 text-paper/60">Everything on screen this week.</p>

      {error && <p className="mt-8 text-rose-400">{error}</p>}

      <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {(movies ?? Array.from({ length: 4 }, () => null)).map((m, i) =>
          m ? (
            <motion.li
              key={m._id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <MovieCard
                id={m._id}
                title={m.title}
                rating={m.rating}
                ageRating={m.ageRating}
                image={m.tallBanner}
                genre={m.genre}
                duration={m.duration}
              />
            </motion.li>
          ) : (
            <li key={i} className="aspect-[2/3] animate-pulse rounded-2xl bg-velvet-800" />
          ),
        )}
      </ul>
    </div>
  );
}
