'use strict';

/**
 * Seeds demo data: four movies with showtimes for the next 7 days and a
 * demo user. Safe to run again. Each run replaces the seeded movies, drops
 * bookings made against them and resets the demo user's password.
 *
 *   MONGO_URI        Mongo connection string (required)
 *   DEMO_EMAIL       default demo@frontrow.demo
 *   DEMO_PASSWORD    default FrontRowDemo2026
 *   SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
 *                    optional. Creates or updates an admin account.
 */

const { MongoClient, ObjectId } = require('mongodb');
const bcryptjs = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/frontrow';
const DEMO_EMAIL = process.env.DEMO_EMAIL || 'demo@frontrow.demo';
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'FrontRowDemo2026';

// Banners are served by the frontend (frontend/public/img/movies) so they come
// from the static site's CDN instead of waking the API. A path relative to
// the site root works on Azure Static Web Apps and in local dev alike.
const banner = (name) => `/img/movies/${name}.webp`;

const MOVIES = [
  {
    title: 'Moana 2',
    description: 'Moana answers a call from her ancestors and sails to the far seas of Oceania with a new crew.',
    releaseDate: '2024-11-27',
    duration: 100,
    genre: 'Animation',
    rating: '6.8',
    ageRating: 'E',
    tallBanner: banner('moana-2-poster'),
    wideBanner: banner('moana-2-wide'),
    actors: ["Auli'i Cravalho", 'Dwayne Johnson'],
    director: 'David G. Derrick Jr.',
  },
  {
    title: 'Interstellar',
    description: 'A team of explorers travels through a wormhole in search of a new home for humanity.',
    releaseDate: '2014-11-07',
    duration: 169,
    genre: 'Sci-Fi',
    rating: '8.7',
    ageRating: 'PG-13',
    tallBanner: banner('interstellar-poster'),
    wideBanner: banner('interstellar-wide'),
    actors: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    director: 'Christopher Nolan',
  },
  {
    title: 'Inception',
    description: 'A thief who steals secrets through dreams is offered a chance to plant an idea instead.',
    releaseDate: '2010-07-16',
    duration: 148,
    genre: 'Action',
    rating: '8.8',
    ageRating: 'PG-13',
    tallBanner: banner('inception-poster'),
    wideBanner: banner('inception-wide'),
    actors: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page'],
    director: 'Christopher Nolan',
  },
  {
    title: 'The Matrix Resurrections',
    description: 'Neo lives an ordinary life in San Francisco until a familiar choice pulls him back down the rabbit hole.',
    releaseDate: '2021-12-22',
    duration: 148,
    genre: 'Sci-Fi',
    rating: '5.7',
    ageRating: 'R',
    tallBanner: banner('the-matrix-resurrections-poster'),
    wideBanner: banner('the-matrix-resurrections-wide'),
    actors: ['Keanu Reeves', 'Carrie-Anne Moss', 'Yahya Abdul-Mateen II'],
    director: 'Lana Wachowski',
  },
];

const CINEMAS = [
  { name: 'SCOPE CINEMA - ColPetty', formats: ['Digital 2D', 'IMAX 3D'] },
  { name: 'Main Hall', formats: ['Digital 2D'] },
];
const TIMES = ['10:30AM', '02:00PM', '06:30PM', '09:15PM'];

// Counts from today in Colombo, where the cinemas are. The nightly run starts
// at 20:43 UTC, when it's already the next day there.
function nextDays(n) {
  const days = [];
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  for (let i = 0; i < n; i += 1) {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function buildCinemas(movieIndex) {
  const days = nextDays(7);
  return CINEMAS.map((cinema, cIdx) => ({
    name: cinema.name,
    formats: cinema.formats.map((type, fIdx) => ({
      type,
      // Spread movies across time slots so each day has a full schedule
      showtimes: days.flatMap((date) =>
        TIMES.filter((_, tIdx) => (tIdx + movieIndex + cIdx + fIdx) % 2 === 0).map((time) => ({
          showtimeId: new ObjectId().toHexString(),
          time,
          date,
        })),
      ),
    })),
  }));
}

async function upsertUser(db, { email, password, firstName, lastName, isAdmin, isDemo }) {
  const hashed = await bcryptjs.hash(password, 10);
  await db.collection('users').updateOne(
    { email },
    {
      $set: { password: hashed, isAdmin, isDemo, firstName, lastName },
      $setOnInsert: { email, phone: '0770000000' },
    },
    { upsert: true },
  );
}

async function main() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db('frontrow');

  const oldIds = (await db.collection('movies').find({ seed: true }, { projection: { _id: 1 } }).toArray())
    .map((m) => m._id);
  if (oldIds.length) {
    const asStrings = oldIds.map((id) => id.toHexString());
    await db.collection('bookings').deleteMany({ movieId: { $in: [...oldIds, ...asStrings] } });
    await db.collection('movies').deleteMany({ _id: { $in: oldIds } });
  }

  const docs = MOVIES.map((movie, i) => ({
    ...movie,
    cinemas: buildCinemas(i),
    adultTicketPrice: 1500,
    kidTicketPrice: 1000,
    seed: true,
  }));
  await db.collection('movies').insertMany(docs);

  await upsertUser(db, {
    email: DEMO_EMAIL, password: DEMO_PASSWORD, firstName: 'Demo', lastName: 'User', isAdmin: false, isDemo: true,
  });
  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    await upsertUser(db, {
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      firstName: 'Front Row',
      lastName: 'Admin',
      isAdmin: true,
      isDemo: false,
    });
  }

  console.log(`Seeded ${docs.length} movies (removed ${oldIds.length} old ones) and demo user ${DEMO_EMAIL}`);
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
