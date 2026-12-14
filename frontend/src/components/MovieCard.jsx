import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FaStar } from "react-icons/fa";

export default function MovieCard({ id, title, rating, ageRating, image, genre, duration }) {
  return (
    <Link to={`/movies/${id}`} className="group block">
      <div className="relative aspect-2/3 overflow-hidden rounded-2xl bg-velvet-800 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
        <img
          src={image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md bg-velvet-950/70 px-2 py-0.5 text-xs font-semibold backdrop-blur-sm">
          {ageRating}
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <h3 className="font-sans text-base font-bold leading-snug tracking-normal group-hover:text-amber-400">
          {title}
        </h3>
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-sm text-paper/60">
          <FaStar className="text-amber-400" /> {rating}
        </span>
      </div>
      {genre && (
        <p className="text-sm text-paper/50">
          {genre}
          {duration ? `, ${duration} min` : ""}
        </p>
      )}
    </Link>
  );
}

MovieCard.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  ageRating: PropTypes.string.isRequired,
  image: PropTypes.string.isRequired,
  genre: PropTypes.string,
  duration: PropTypes.number,
};
