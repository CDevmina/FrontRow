import PropTypes from "prop-types";
import { formatLKR } from "../utils/seatHelpers";

function Stepper({ label, note, count, price, onMinus, onPlus, minusDisabled, plusDisabled }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-paper/50">
          {note ? `${note}, ` : ""}
          {formatLKR(price)} each
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={onMinus}
          disabled={minusDisabled}
          aria-label={`One less ${label.toLowerCase()} ticket`}
          className="grid h-8 w-8 place-items-center rounded-full border border-velvet-600 text-lg leading-none transition hover:border-amber-400 disabled:opacity-30"
        >
          −
        </button>
        <span className="w-4 text-center font-bold tabular-nums">{count}</span>
        <button
          onClick={onPlus}
          disabled={plusDisabled}
          aria-label={`One more ${label.toLowerCase()} ticket`}
          className="grid h-8 w-8 place-items-center rounded-full border border-velvet-600 text-lg leading-none transition hover:border-amber-400 disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  );
}

Stepper.propTypes = {
  label: PropTypes.string.isRequired,
  note: PropTypes.string,
  count: PropTypes.number.isRequired,
  price: PropTypes.number.isRequired,
  onMinus: PropTypes.func.isRequired,
  onPlus: PropTypes.func.isRequired,
  minusDisabled: PropTypes.bool,
  plusDisabled: PropTypes.bool,
};

const TicketSelection = ({
  selectedSeats,
  adultTickets,
  setAdultTickets,
  childTickets,
  setChildTickets,
  ADULT_PRICE,
  CHILD_PRICE,
}) => {
  const full = adultTickets + childTickets >= selectedSeats.length;
  const total = adultTickets * ADULT_PRICE + childTickets * CHILD_PRICE;
  const unassigned = selectedSeats.length - adultTickets - childTickets;

  return (
    <div className="mt-6 border-t border-velvet-700 pt-3">
      <div className="divide-y divide-velvet-700">
        <Stepper
          label="Adult"
          count={adultTickets}
          price={ADULT_PRICE}
          onMinus={() => setAdultTickets(Math.max(adultTickets - 1, 0))}
          onPlus={() => setAdultTickets(adultTickets + 1)}
          minusDisabled={adultTickets <= 0}
          plusDisabled={full}
        />
        <Stepper
          label="Child"
          note="ages 3 to 12"
          count={childTickets}
          price={CHILD_PRICE}
          onMinus={() => setChildTickets(Math.max(childTickets - 1, 0))}
          onPlus={() => setChildTickets(childTickets + 1)}
          minusDisabled={childTickets <= 0}
          plusDisabled={full}
        />
      </div>
      {unassigned > 0 && (
        <p className="mt-2 text-xs text-amber-300">
          {unassigned} seat{unassigned > 1 ? "s" : ""} still need a ticket type.
        </p>
      )}
      <div className="mt-4 flex items-baseline justify-between border-t border-velvet-700 pt-4">
        <span className="text-sm text-paper/70">Total</span>
        <span className="font-heading text-4xl font-black tabular-nums">{formatLKR(total)}</span>
      </div>
    </div>
  );
};

TicketSelection.propTypes = {
  selectedSeats: PropTypes.array.isRequired,
  adultTickets: PropTypes.number.isRequired,
  setAdultTickets: PropTypes.func.isRequired,
  childTickets: PropTypes.number.isRequired,
  setChildTickets: PropTypes.func.isRequired,
  ADULT_PRICE: PropTypes.number.isRequired,
  CHILD_PRICE: PropTypes.number.isRequired,
};

export default TicketSelection;
