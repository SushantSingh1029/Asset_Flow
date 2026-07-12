const Booking = require('../../models/Booking');

class BookingMetrics {
  async getRecentActivity() {
    return await Booking.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  async getResourceUtilization() {
    return await Booking.aggregate([
      { $group: { _id: '$resource', totalBookings: { $sum: 1 } } },
      { $lookup: { from: 'bookingresources', localField: '_id', foreignField: '_id', as: 'resourceInfo' } },
      { $unwind: '$resourceInfo' },
      { $project: { name: '$resourceInfo.name', totalBookings: 1 } },
      { $sort: { totalBookings: -1 } },
      { $limit: 5 }
    ]);
  }
}

module.exports = new BookingMetrics();
