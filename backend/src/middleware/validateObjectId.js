import mongoose from 'mongoose';

const validateObjectId = (req, res, next) => {
  const { id } = req.params;

  if (!id || !/^[a-fA-F0-9]{24}$/.test(id) || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: 'ID tidak valid',
      errors: { id: 'Format ID tidak valid' },
    });
  }

  return next();
};

export default validateObjectId;
