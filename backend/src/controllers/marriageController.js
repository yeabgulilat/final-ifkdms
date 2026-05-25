const Marriage = require('../models/Marriage');
const { parsePagination, sendList } = require('../lib/pagination');

exports.getMarriages = async (req, res) => {
  try {
    const { status, kebele, search } = req.query;
    const { hasPage, page, limit, skip } = parsePagination(req.query, { defaultLimit: 25, maxLimit: 100 });
    const filter = {};
    if (status) filter.status = status;
    if (kebele) filter.kebele = kebele;
    if (search) {
      filter.$or = [
        { husbandName: { $regex: search, $options: 'i' } },
        { wifeName: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Marriage.countDocuments(filter);
    let query = Marriage.find(filter).sort({ createdAt: -1 });
    if (hasPage) query = query.skip(skip).limit(limit);

    const data = await query;
    return sendList(res, { data, total, page, limit, hasPage });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createMarriage = async (req, res) => {
  try {
    const documents = {};
    if (req.files) {
      Object.keys(req.files).forEach(f => { documents[f] = req.files[f][0].filename; });
    }
    const marriage = await Marriage.create({
      ...req.body,
      documents,
      registeredBy:   req.user.name,
      registeredById: req.user._id,
      status: 'pending',
    });
    res.status(201).json({ success: true, data: marriage });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected.' });
    }
    const marriage = await Marriage.findByIdAndUpdate(
      req.params.id,
      { status, note: note || '', reviewedBy: req.user._id, reviewedAt: new Date() },
      { new: true }
    );
    if (!marriage) return res.status(404).json({ message: 'Marriage record not found.' });
    res.json({ success: true, data: marriage });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteMarriage = async (req, res) => {
  try {
    const marriage = await Marriage.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, deletedAt: new Date(), deletedBy: req.user._id },
      { new: true }
    );
    if (!marriage) return res.status(404).json({ message: 'Marriage record not found.' });
    res.json({ success: true, message: 'Marriage record deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};