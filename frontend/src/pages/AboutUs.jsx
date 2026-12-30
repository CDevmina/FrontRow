import { Link } from "react-router-dom";
import { motion } from "motion/react";
import heroImage from "../assets/images/AboutUs/5.webp";

const ease = [0.22, 1, 0.36, 1];

// What happens to one seat, in order. Each step names the piece of the
// stack that does the work.
const lifecycle = [
  {
    title: "You open a showtime",
    body: "The browser joins a Socket.IO room for that showtime, so it hears about every seat change from now on.",
    tech: "socket.io  join-showtime",
  },
  {
    title: "You tap a seat",
    body: "A booking session is written to Redis with a 5 minute expiry, and the seat is broadcast as held to everyone else in the room.",
    tech: "Redis  EX 300",
  },
  {
    title: "Someone else taps it too",
    body: "They can't. Their map already shows it as held, and the API checks the session before it takes a booking.",
    tech: "seats-locked",
  },
  {
    title: "You pay",
    body: "Payment runs in demo mode, so nothing is charged. The booking is saved to MongoDB, and the seat turns sold on every open map.",
    tech: "MongoDB  seats-booked",
  },
  {
    title: "Or you walk away",
    body: "The Redis key runs out after 5 minutes and the seat goes back on sale without anyone cleaning up.",
    tech: "seats-unlocked",
  },
];

const stack = [
  ["React 18 + Vite", "Pages, the seat map and the booking flow"],
  ["Tailwind CSS + Motion", "Styling and the animations on this site"],
  ["Express + OpenAPI", "REST API, described in openapi.yaml"],
  ["Socket.IO", "Live seat holds, releases and sales"],
  ["Redis", "Booking sessions that expire on their own"],
  ["MongoDB", "Films, showtimes, users and bookings"],
  ["JWT", "Login sessions for the API"],
  ["Demo payments", "Checkout without real money"],
];

export default function AboutUs() {
  return (
    <div>
      <section className="grain relative -mt-20 h-[60vh] min-h-[420px] overflow-hidden md:-mt-24">
        <img src={heroImage} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-velvet-900 via-velvet-900/50 to-velvet-950/40" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-12 md:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="max-w-4xl font-heading text-6xl font-black uppercase leading-[0.9] md:text-8xl md:leading-none"
          >
            Two people, one seat, no double booking
          </motion.h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pt-16 md:px-8 lg:grid-cols-[1fr_1.4fr]">
        <p className="text-lg leading-relaxed text-paper/80">
          Front Row is a cinema booking site built to show the hard part of
          ticketing: lots of people looking at the same seats at the same
          time. Every open seat map updates live, seats are held while you pay,
          and holds expire by themselves if you don&apos;t.
        </p>
        <p className="leading-relaxed text-paper/60">
          It runs as a public demo: a demo account, a seeded week of
          showtimes that resets every night, and deployment to Azure Container
          Apps and Static Web Apps from GitHub Actions on every push.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 md:px-8">
        <h2 className="font-heading text-5xl font-black uppercase md:text-6xl">
          The life of a seat
        </h2>
        <ol className="relative mt-10 space-y-8 border-l border-velvet-600 pl-8">
          {lifecycle.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.05, ease }}
              className="relative"
            >
              <span className="absolute left-[-41px] top-1 grid h-5 w-5 place-items-center rounded-full border-2 border-amber-400 bg-velvet-900 text-[10px] font-bold text-amber-400">
                {i + 1}
              </span>
              <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between md:gap-8">
                <div className="max-w-2xl">
                  <h3 className="font-sans text-xl font-bold tracking-normal">{s.title}</h3>
                  <p className="mt-1 leading-relaxed text-paper/65">{s.body}</p>
                </div>
                <code className="shrink-0 rounded-lg bg-velvet-800 px-2.5 py-1 font-mono text-xs text-amber-300">
                  {s.tech}
                </code>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 md:px-8">
        <h2 className="font-heading text-5xl font-black uppercase md:text-6xl">
          What it&apos;s built with
        </h2>
        <dl className="mt-8 grid gap-px overflow-hidden rounded-3xl bg-velvet-700 sm:grid-cols-2 lg:grid-cols-4">
          {stack.map(([name, what]) => (
            <div key={name} className="bg-velvet-900 p-6">
              <dt className="font-bold">{name}</dt>
              <dd className="mt-1 text-sm text-paper/55">{what}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/booking" className="btn-primary">
            Try a booking
          </Link>
          <a
            href="https://github.com/CDevmina/FrontRow"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
          >
            Read the code
          </a>
        </div>
      </section>
    </div>
  );
}
