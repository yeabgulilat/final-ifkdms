const User       = require('../models/User');
const Resident   = require('../models/Resident');
const Request    = require('../models/Request');
const VitalEvent = require('../models/VitalEvent');
const Marriage   = require('../models/Marriage');
const Divorce    = require('../models/Divorce');
const Migration  = require('../models/Migration');

function parseDateRange(query) {
  const from = query.from ? new Date(query.from) : null;
  const to = query.to ? new Date(query.to) : null;
  if (to) to.setHours(23, 59, 59, 999);
  const match = {};
  if (from || to) {
    match.createdAt = {};
    if (from) match.createdAt.$gte = from;
    if (to) match.createdAt.$lte = to;
  }
  return match;
}

// GET /api/stats/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, totalResidents, totalRequests,
      pendingRequests, approvedRequests, rejectedRequests,
      totalVitalEvents, totalMarriages, totalDivorces, totalMigrations,
      pendingMarriages, pendingDivorces, pendingMigrations,
      maleResidents, femaleResidents, activeUsers,
      births, deaths,
    ] = await Promise.all([
      User.countDocuments(),
      Resident.countDocuments(),
      Request.countDocuments(),
      Request.countDocuments({ status: 'pending' }),
      Request.countDocuments({ status: 'approved' }),
      Request.countDocuments({ status: 'rejected' }),
      VitalEvent.countDocuments(),
      Marriage.countDocuments(),
      Divorce.countDocuments(),
      Migration.countDocuments(),
      Marriage.countDocuments({ status: 'pending' }),
      Divorce.countDocuments({ status: 'pending' }),
      Migration.countDocuments({ status: 'pending' }),
      Resident.countDocuments({ gender: 'Male' }),
      Resident.countDocuments({ gender: 'Female' }),
      User.countDocuments({ status: 'active' }),
      VitalEvent.countDocuments({ type: 'birth' }),
      VitalEvent.countDocuments({ type: 'death' }),
    ]);

    const certTypes = await Request.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await Request.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      success: true,
      data: {
        totalUsers, totalResidents, totalRequests,
        pendingRequests, approvedRequests, rejectedRequests,
        totalVitalEvents, totalMarriages, totalDivorces, totalMigrations,
        pendingMarriages, pendingDivorces, pendingMigrations,
        maleResidents, femaleResidents, activeUsers,
        totalBirths: births,
        totalDeaths: deaths,
        certTypes,
        monthlyTrend,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/stats/analytics?from=&to=
exports.getAnalytics = async (req, res) => {
  try {
    const dateMatch = parseDateRange(req.query);
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const trendMatch = Object.keys(dateMatch).length
      ? dateMatch
      : { createdAt: { $gte: sixMonthsAgo } };

    const monthGroup = {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    };
    const monthSort = { $sort: { '_id.year': 1, '_id.month': 1 } };

    const vitalTrendMatch = { ...trendMatch };
    const [
      vitalEventsByType,
      vitalEventsMonthly,
      birthsMonthly,
      deathsMonthly,
      marriagesMonthly,
      divorcesMonthly,
      migrationsMonthly,
      migrationsByType,
      residentsMonthly,
      certTypes,
    ] = await Promise.all([
      VitalEvent.aggregate([
        { $match: dateMatch },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      VitalEvent.aggregate([{ $match: vitalTrendMatch }, monthGroup, monthSort]),
      VitalEvent.aggregate([
        { $match: { ...vitalTrendMatch, type: 'birth' } },
        monthGroup,
        monthSort,
      ]),
      VitalEvent.aggregate([
        { $match: { ...vitalTrendMatch, type: 'death' } },
        monthGroup,
        monthSort,
      ]),
      Marriage.aggregate([{ $match: trendMatch }, monthGroup, monthSort]),
      Divorce.aggregate([{ $match: trendMatch }, monthGroup, monthSort]),
      Migration.aggregate([{ $match: trendMatch }, monthGroup, monthSort]),
      Migration.aggregate([
        { $match: dateMatch },
        { $group: { _id: '$migrationType', count: { $sum: 1 } } },
      ]),
      Resident.aggregate([{ $match: trendMatch }, monthGroup, monthSort]),
      Request.aggregate([
        { $match: dateMatch },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        vitalEventsByType,
        vitalEventsMonthly,
        birthsMonthly,
        deathsMonthly,
        marriagesMonthly,
        divorcesMonthly,
        migrationsMonthly,
        migrationsByType,
        populationTrend: residentsMonthly,
        certTypes,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
