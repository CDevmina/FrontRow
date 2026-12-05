const { getDB } = require('../utils/mongoUtil');
const { ObjectId } = require('mongodb');
const BookingsService = require('../service/BookingsService');
const { getSocketIO } = require('../utils/socketUtil');

jest.mock('../utils/mongoUtil');
jest.mock('../utils/socketUtil');

const MOVIE_ID = '60f1b7e7c50b02b4c8cfc047';
const USER_ID = '60f1b7e7c50b02b4c8cfc048';
const BOOKING_ID = '60f1b7e7c50b02b4c8cfc049';

describe('BookingsService', () => {
  let dbMock;
  let ioMock;
  let roomMock;

  beforeEach(() => {
    // Reset rather than clear, so a queued mockResolvedValueOnce from one
    // test can never leak into the next.
    jest.resetAllMocks();
    dbMock = {
      collection: jest.fn().mockReturnThis(),
      find: jest.fn().mockReturnThis(),
      findOne: jest.fn(),
      insertOne: jest.fn(),
      deleteOne: jest.fn(),
      toArray: jest.fn()
    };
    getDB.mockReturnValue(dbMock);

    roomMock = { emit: jest.fn() };
    ioMock = { to: jest.fn().mockReturnValue(roomMock) };
    getSocketIO.mockReturnValue(ioMock);
  });

  describe('createBooking', () => {
    const body = {
      bookingNumber: 'FR-1001',
      movieId: MOVIE_ID,
      showtimeId: 'st-1',
      seats: [{ seatNumber: 'A1' }, { seatNumber: 'A2' }],
      adultTickets: 1,
      childTickets: 1,
      amount: 2500
    };

    it('stores a pending booking and tells everyone on the showtime', async () => {
      const created = { _id: new ObjectId(BOOKING_ID), ...body, status: 'PENDING' };
      dbMock.findOne.mockResolvedValueOnce({ _id: new ObjectId(MOVIE_ID), title: 'Movie 1' });
      dbMock.toArray.mockResolvedValueOnce([]);
      dbMock.insertOne.mockResolvedValueOnce({ insertedId: created._id });
      dbMock.findOne.mockResolvedValueOnce(created);

      const result = await BookingsService.createBooking(body, USER_ID);

      expect(result).toBe(created);
      expect(dbMock.insertOne).toHaveBeenCalledWith(expect.objectContaining({
        bookingNumber: 'FR-1001',
        movieId: ObjectId.createFromHexString(MOVIE_ID),
        userId: ObjectId.createFromHexString(USER_ID),
        showtimeId: 'st-1',
        seats: body.seats,
        status: 'PENDING',
        createdAt: expect.any(Date)
      }));
      expect(ioMock.to).toHaveBeenCalledWith('showtime-st-1');
      expect(roomMock.emit).toHaveBeenCalledWith('seats-booked', {
        seats: ['A1', 'A2'],
        showtimeId: 'st-1',
        bookingId: BOOKING_ID
      });
    });

    it('rejects an empty seat list', async () => {
      await expect(BookingsService.createBooking({ ...body, seats: [] }, USER_ID))
        .rejects.toThrow('Seats cannot be empty');
      expect(dbMock.insertOne).not.toHaveBeenCalled();
    });

    it('rejects a ticket count that does not match the seats', async () => {
      await expect(BookingsService.createBooking({ ...body, adultTickets: 2 }, USER_ID))
        .rejects.toThrow('Number of tickets (3) must match number of seats (2)');
      expect(dbMock.insertOne).not.toHaveBeenCalled();
    });

    it('rejects an unknown movie', async () => {
      dbMock.findOne.mockResolvedValueOnce(null);

      await expect(BookingsService.createBooking(body, USER_ID))
        .rejects.toThrow('Invalid movie ID: Movie not found');
      expect(dbMock.insertOne).not.toHaveBeenCalled();
    });

    it('refuses seats that are already booked', async () => {
      dbMock.findOne.mockResolvedValueOnce({ _id: new ObjectId(MOVIE_ID) });
      dbMock.toArray.mockResolvedValueOnce([{ seats: [{ seatNumber: 'A1' }] }]);

      await expect(BookingsService.createBooking(body, USER_ID))
        .rejects.toThrow('One or more selected seats are already booked');
      expect(dbMock.insertOne).not.toHaveBeenCalled();
      expect(roomMock.emit).not.toHaveBeenCalled();
    });
  });

  describe('deleteBooking', () => {
    it('deletes the user\'s own booking', async () => {
      dbMock.deleteOne.mockResolvedValue({ deletedCount: 1 });

      await BookingsService.deleteBooking(BOOKING_ID, USER_ID);
      expect(dbMock.collection).toHaveBeenCalledWith('bookings');
      expect(dbMock.deleteOne).toHaveBeenCalledWith({
        _id: ObjectId.createFromHexString(BOOKING_ID),
        userId: ObjectId.createFromHexString(USER_ID)
      });
    });

    it('throws if the booking is not found', async () => {
      dbMock.deleteOne.mockResolvedValue({ deletedCount: 0 });

      await expect(BookingsService.deleteBooking(BOOKING_ID, USER_ID))
        .rejects.toThrow('Booking not found or you do not have permission to delete this booking');
    });

    it('wraps database errors', async () => {
      dbMock.deleteOne.mockRejectedValue(new Error('Delete error'));

      await expect(BookingsService.deleteBooking(BOOKING_ID, USER_ID))
        .rejects.toThrow('Error deleting booking: Delete error');
    });
  });

  describe('getBookingById', () => {
    it('returns the booking when it belongs to the user', async () => {
      const booking = { seats: [{ seatNumber: 'A1' }] };
      dbMock.findOne.mockResolvedValue(booking);

      const result = await BookingsService.getBookingById(BOOKING_ID, USER_ID);
      expect(result).toEqual(booking);
      expect(dbMock.findOne).toHaveBeenCalledWith({
        _id: ObjectId.createFromHexString(BOOKING_ID),
        userId: ObjectId.createFromHexString(USER_ID)
      });
    });

    it('throws if the booking is not found', async () => {
      dbMock.findOne.mockResolvedValue(null);

      await expect(BookingsService.getBookingById(BOOKING_ID, USER_ID))
        .rejects.toThrow('Booking not found or you do not have permission to view this booking');
    });

    it('wraps database errors', async () => {
      dbMock.findOne.mockRejectedValue(new Error('Fetch error'));

      await expect(BookingsService.getBookingById(BOOKING_ID, USER_ID))
        .rejects.toThrow('Error fetching booking: Fetch error');
    });
  });

  describe('getBookings', () => {
    const movie = {
      title: 'Movie 1',
      cinemas: [{
        name: 'Colombo City',
        formats: [{ type: 'IMAX', showtimes: [{ showtimeId: 'st-1', time: '18:00', date: '2026-12-05' }] }]
      }]
    };
    const booking = {
      bookingNumber: 'FR-1001',
      showtimeId: 'st-1',
      seats: [{ seatNumber: 'A1' }, { seatNumber: 'A2' }],
      amount: 2500,
      status: 'CONFIRMED',
      createdAt: new Date('2026-12-01T10:00:00Z')
    };

    it('returns the user\'s bookings with showtime details', async () => {
      dbMock.toArray.mockResolvedValue([booking]);
      dbMock.findOne.mockResolvedValue(movie);

      const result = await BookingsService.getBookings(USER_ID);
      expect(dbMock.find).toHaveBeenCalledWith({ userId: ObjectId.createFromHexString(USER_ID) });
      expect(result).toEqual([{
        bookingNumber: 'FR-1001',
        movieTitle: 'Movie 1',
        seats: ['A1', 'A2'],
        amount: 2500,
        status: 'CONFIRMED',
        createdAt: booking.createdAt,
        cinemaLocation: 'Colombo City',
        theatreType: 'IMAX',
        showTime: '18:00',
        showDate: '2026-12-05'
      }]);
    });

    it('still lists a booking whose movie has since been removed', async () => {
      dbMock.toArray.mockResolvedValue([booking]);
      dbMock.findOne.mockResolvedValue(null);

      const result = await BookingsService.getBookings(USER_ID);
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({ bookingNumber: 'FR-1001', movieTitle: '', seats: ['A1', 'A2'] });
    });

    it('wraps database errors', async () => {
      dbMock.toArray.mockRejectedValue(new Error('Fetch error'));

      await expect(BookingsService.getBookings(USER_ID))
        .rejects.toThrow('Error fetching bookings: Fetch error');
    });
  });

  describe('getPaymentHistory', () => {
    it('still lists a payment whose movie has since been removed', async () => {
      dbMock.toArray.mockResolvedValue([{
        bookingNumber: 'FR-1001',
        showtimeId: 'st-1',
        seats: [{ seatNumber: 'A1' }],
        amount: 1500,
        status: 'CONFIRMED',
        createdAt: new Date('2026-12-01T10:00:00Z')
      }]);
      dbMock.findOne.mockResolvedValue(null);

      const result = await BookingsService.getPaymentHistory(USER_ID);
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({ bookingNumber: 'FR-1001', movieTitle: '' });
    });
  });
});
