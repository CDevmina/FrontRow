import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaMapMarkerAlt, FaCalendarAlt, FaClock } from "react-icons/fa";
import { AnimatePresence, motion } from "motion/react";
import { getShowtimeDetails } from "../utils/apiService";
import SeatMap, { SeatLegend } from "../components/SeatMap";
import TicketSelection from "../components/TicketSelection";
import ActionButtons from "../components/ActionButtons";
import LoadingScreen from "../components/LoadingScreen";
import { getSocketIO } from "../utils/socketUtil";
import {
  createSession,
  fetchSession,
  updateSession,
  clearSession,
} from "../utils/sessionService";

const SeatsPage = () => {
  const [timeLeft, setTimeLeft] = useState(900);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [adultTickets, setAdultTickets] = useState(0);
  const [childTickets, setChildTickets] = useState(0);
  const [showtimeDetails, setShowtimeDetails] = useState(null);
  const [lockedSeats, setLockedSeats] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const socket = getSocketIO();

  const queryParams = new URLSearchParams(location.search);
  const showtimeId = queryParams.get("showtimeId");

  const rows = 10;
  const cols = 23;

  const seats = useMemo(
    () =>
      Array.from({ length: rows }, (_, rowIndex) =>
        Array.from({ length: cols }, (_, colIndex) => {
          if (colIndex === 5 || colIndex === 11 || colIndex === 17) {
            return null;
          }
          return `${String.fromCharCode(65 + rowIndex)}${colIndex + 1}`;
        })
      ),
    [rows, cols]
  );

  useEffect(() => {
    const fetchShowtimeDetails = async () => {
      try {
        const details = await getShowtimeDetails(showtimeId);
        setShowtimeDetails(details);
      } catch (error) {
        console.error("Failed to fetch showtime details:", error);
      }
    };

    if (showtimeId) {
      fetchShowtimeDetails();
    }
  }, [showtimeId]);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const existingSessionId = sessionStorage.getItem("bookingSessionId");

        if (existingSessionId) {
          // Try to fetch existing session
          try {
            const existingSession = await fetchSession();

            // Check if session is for current showtime
            if (existingSession && existingSession.showtimeId === showtimeId) {
              // Use existing session
              setSelectedSeats(existingSession.selectedSeats);
              setAdultTickets(existingSession.adultTickets);
              setChildTickets(existingSession.childTickets);
              return;
            }

            // If different showtime, clear old session
            sessionStorage.removeItem("bookingSessionId");
          } catch (error) {
            // Session fetch failed, clear invalid session
            sessionStorage.removeItem("bookingSessionId");
            throw error;
          }
        }

        // Create new session
        await createSession({
          showtimeId,
          selectedSeats: [],
          adultTickets: 0,
          childTickets: 0,
        });

        // Initialize with empty state
        setSelectedSeats([]);
        setAdultTickets(0);
        setChildTickets(0);
      } catch (error) {
        console.error("Failed to load session:", error);
      }
    };

    if (showtimeId) {
      loadSession();
    }
  }, [showtimeId]);

  useEffect(() => {
    const updateSessionData = async () => {
      try {
        await updateSession({
          showtimeId,
          selectedSeats,
          adultTickets,
          childTickets,
        });
      } catch (error) {
        console.error("Failed to update session:", error);
      }
    };

    updateSessionData();
  }, [showtimeId, selectedSeats, adultTickets, childTickets]);

  useEffect(() => {
    if (timeLeft <= 0) {
      clearSession();
      alert("Session expired! Redirecting to home page.");
      navigate("/");
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, navigate]);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue =
        "Are you sure you want to leave? This will cancel the booking session.";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("timeLeft", timeLeft.toString());
  }, [timeLeft]);

  useEffect(() => {
    const handleNavigation = (event) => {
      if (
        !window.confirm(
          "Are you sure you want to leave? This will cancel the booking session."
        )
      ) {
        event.preventDefault();
      } else {
        clearSession();
      }
    };

    window.addEventListener("popstate", handleNavigation);

    return () => {
      window.removeEventListener("popstate", handleNavigation);
    };
  }, [navigate]);

  const [limitHit, setLimitHit] = useState(false);

  const handleSeatClick = (seat) => {
    if (showtimeDetails?.bookedSeats.includes(seat)) return;

    if (selectedSeats.includes(seat)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seat));
      // Take the seat off whichever ticket type still has one
      if (adultTickets > 0) setAdultTickets(adultTickets - 1);
      else setChildTickets(Math.max(childTickets - 1, 0));
      setLimitHit(false);
    } else if (selectedSeats.length < 6) {
      setSelectedSeats([...selectedSeats, seat]);
      setAdultTickets(adultTickets + 1);
    } else {
      setLimitHit(true);
    }
  };

  useEffect(() => {
    // Join the showtime room
    socket.emit("join-showtime", showtimeId);

    // Listen for seat lock events
    socket.on("seats-locked", ({ seats, sessionId }) => {
      const currentSessionId = sessionStorage.getItem("bookingSessionId");

      // Only lock seats if they're from a different session
      if (sessionId !== currentSessionId) {
        setLockedSeats((prevLockedSeats) => [...prevLockedSeats, ...seats]);
        console.log("Seats locked:", seats);
      }
    });

    // Listen for seat unlock events
    socket.on("seats-unlocked", ({ seats, sessionId }) => {
      const currentSessionId = sessionStorage.getItem("bookingSessionId");

      // Only unlock seats if they're from a different session
      if (sessionId !== currentSessionId) {
        setLockedSeats((prevLockedSeats) =>
          prevLockedSeats.filter((seat) => !seats.includes(seat))
        );
        console.log("Seats unlocked:", seats);
      }
    });

    // Listen for seats booked events
    socket.on("seats-booked", ({ seats }) => {
      setShowtimeDetails((prevDetails) => ({
        ...prevDetails,
        bookedSeats: [...prevDetails.bookedSeats, ...seats],
      }));
      console.log("Seats booked:", seats);
    });

    // Cleanup on component unmount
    return () => {
      socket.emit("leave-showtime", showtimeId);
      socket.off("seats-locked");
      socket.off("seats-unlocked");
      socket.off("seats-booked");
    };
  }, [socket, showtimeId]);

  if (!showtimeDetails) {
    return <LoadingScreen />;
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = ("0" + (timeLeft % 60)).slice(-2);
  const lowTime = timeLeft < 120;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 md:px-8">
      <div className="flex flex-col gap-6 border-b border-velvet-700 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-amber-400">Pick your seats</p>
          <h1 className="mt-1 font-heading text-5xl font-black uppercase leading-none md:text-7xl">
            {showtimeDetails.movieTitle}
          </h1>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-paper/70">
            <span className="inline-flex items-center gap-2">
              <FaMapMarkerAlt className="text-paper/40" />
              {showtimeDetails.cinemaLocation}
            </span>
            <span className="inline-flex items-center gap-2">
              <FaCalendarAlt className="text-paper/40" />
              {showtimeDetails.date}
            </span>
            <span className="inline-flex items-center gap-2">
              <FaClock className="text-paper/40" />
              {showtimeDetails.time}, {showtimeDetails.theatreType}
            </span>
          </p>
        </div>
        <div
          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
            lowTime ? "border-rose-500/60 text-rose-400" : "border-velvet-600"
          }`}
          role="timer"
          aria-label="Time left to finish booking"
        >
          <span className="text-xs text-paper/60">Seats held for</span>
          <span className="font-heading text-3xl font-black tabular-nums">
            {minutes}:{seconds}
          </span>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <SeatMap
            seats={seats}
            selected={selectedSeats}
            locked={lockedSeats}
            booked={showtimeDetails.bookedSeats}
            onToggle={handleSeatClick}
          />
          <SeatLegend />
        </div>

        <aside className="h-max rounded-3xl border border-velvet-700 bg-velvet-800/60 p-6 lg:sticky lg:top-28">
          <p className="text-sm font-semibold">Your seats</p>
          <ul className="mt-3 flex min-h-[2.25rem] flex-wrap gap-2" aria-live="polite">
            {selectedSeats.length === 0 && (
              <li className="text-sm text-paper/50">
                Tap a seat on the map. You can take up to six.
              </li>
            )}
            <AnimatePresence initial={false}>
              {selectedSeats.map((s) => (
                <motion.li
                  key={s}
                  layout
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                >
                  <button
                    onClick={() => handleSeatClick(s)}
                    className="rounded-full bg-amber-400 px-3 py-1 text-sm font-bold text-velvet-900"
                    aria-label={`Remove seat ${s}`}
                  >
                    {s} ×
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {limitHit && (
            <p className="mt-2 text-sm text-rose-400">
              Six seats is the most one booking can hold.
            </p>
          )}

          <TicketSelection
            selectedSeats={selectedSeats}
            adultTickets={adultTickets}
            setAdultTickets={setAdultTickets}
            childTickets={childTickets}
            setChildTickets={setChildTickets}
            ADULT_PRICE={showtimeDetails.adultTicketPrice}
            CHILD_PRICE={showtimeDetails.kidTicketPrice}
          />

          <ActionButtons
            selectedSeats={selectedSeats}
            disabled={selectedSeats.length !== adultTickets + childTickets}
            onBack={() => {
              clearSession();
              navigate(-1);
            }}
          />
        </aside>
      </div>
    </div>
  );
};

export default SeatsPage;
