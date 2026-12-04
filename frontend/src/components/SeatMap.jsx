import PropTypes from "prop-types";
import { motion } from "motion/react";

// Shared seat map used by the seat picker and the home page demo.
// `seats` is an array of rows; a null entry is an aisle gap.

function Seat({ id, state, onClick, compact }) {
  const base = compact ? "h-4 w-4 sm:h-5 sm:w-5" : "h-5 w-5 sm:h-6 sm:w-6";
  const look = {
    free: "bg-velvet-600 hover:bg-paper/70 cursor-pointer",
    selected: "bg-amber-400 shadow-[0_0_18px_rgba(245,184,65,0.65)] cursor-pointer",
    locked: "bg-rose-500/80 cursor-not-allowed",
    booked: "bg-velvet-700 cursor-not-allowed opacity-50",
  }[state];

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={state === "locked" || state === "booked"}
      aria-label={`Seat ${id}, ${state === "free" ? "available" : state}`}
      aria-pressed={state === "selected"}
      title={id}
      whileHover={state === "free" ? { y: -2 } : undefined}
      whileTap={state === "free" || state === "selected" ? { scale: 0.85 } : undefined}
      animate={
        state === "selected"
          ? { scale: [1, 1.25, 1] }
          : state === "locked"
            ? { opacity: [0.55, 1, 0.55] }
            : { scale: 1, opacity: state === "booked" ? 0.5 : 1 }
      }
      transition={
        state === "locked"
          ? { duration: 1.6, repeat: Infinity }
          : { duration: 0.3 }
      }
      className={`${base} rounded-t-[45%] rounded-b-md transition-colors ${look}`}
    />
  );
}

Seat.propTypes = {
  id: PropTypes.string.isRequired,
  state: PropTypes.oneOf(["free", "selected", "locked", "booked"]).isRequired,
  onClick: PropTypes.func,
  compact: PropTypes.bool,
};

export default function SeatMap({
  seats,
  selected,
  locked,
  booked,
  onToggle,
  compact = false,
  showLabels = true,
}) {
  const stateOf = (id) =>
    booked.includes(id)
      ? "booked"
      : locked.includes(id)
        ? "locked"
        : selected.includes(id)
          ? "selected"
          : "free";

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="mx-auto w-max px-2">
        {/* Curved screen with a soft projector glow */}
        <div className="relative mx-auto mb-10 w-[92%]">
          <div className="h-3 rounded-[50%/100%_100%_0_0] border-t-4 border-amber-300/80" />
          <div className="pointer-events-none absolute inset-x-0 top-1 h-16 bg-gradient-to-b from-amber-300/20 to-transparent blur-md" />
          <p className="mt-1 text-center text-[11px] font-semibold tracking-[0.3em] text-paper/40">
            SCREEN
          </p>
        </div>

        <div className={`flex flex-col ${compact ? "gap-1.5" : "gap-2"}`}>
          {seats.map((row, r) => (
            <div key={r} className="flex items-center gap-1.5 sm:gap-2">
              {showLabels && (
                <span className="w-4 text-right text-[11px] font-semibold text-paper/35">
                  {String.fromCharCode(65 + r)}
                </span>
              )}
              {row.map((id, c) =>
                id ? (
                  <Seat
                    key={id}
                    id={id}
                    compact={compact}
                    state={stateOf(id)}
                    onClick={() => onToggle?.(id)}
                  />
                ) : (
                  <span
                    key={`gap-${r}-${c}`}
                    className={compact ? "w-2 sm:w-3" : "w-3 sm:w-5"}
                  />
                ),
              )}
              {showLabels && (
                <span className="w-4 text-[11px] font-semibold text-paper/35">
                  {String.fromCharCode(65 + r)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

SeatMap.propTypes = {
  seats: PropTypes.arrayOf(PropTypes.array).isRequired,
  selected: PropTypes.array.isRequired,
  locked: PropTypes.array.isRequired,
  booked: PropTypes.array.isRequired,
  onToggle: PropTypes.func,
  compact: PropTypes.bool,
  showLabels: PropTypes.bool,
};

export function SeatLegend() {
  const items = [
    ["bg-velvet-600", "Free"],
    ["bg-amber-400", "Yours"],
    ["bg-rose-500/80", "Someone is choosing"],
    ["bg-velvet-700 opacity-50", "Sold"],
  ];
  return (
    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-paper/60">
      {items.map(([c, l]) => (
        <li key={l} className="flex items-center gap-2">
          <span className={`h-3.5 w-3.5 rounded-t-[45%] rounded-b-sm ${c}`} />
          {l}
        </li>
      ))}
    </ul>
  );
}
