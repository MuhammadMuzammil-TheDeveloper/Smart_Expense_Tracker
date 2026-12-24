import { Category, NAME_COLLATION } from '../models/category.model.js';

// A user sees the default categories and their own.
const visibleTo = (userId) => ({ $or: [{ userId: null }, { userId }] });

export const findVisible = (userId, filter = {}) =>
  Category.find({ ...filter, ...visibleTo(userId) }).collation(NAME_COLLATION).sort({ name: 1 });

export const findVisibleById = (id, userId) => Category.findOne({ _id: id, ...visibleTo(userId) });

export const defaultExists = ({ type, name }) =>
  Category.exists({ userId: null, type, name }).collation(NAME_COLLATION);

export const createCategory = (categoryData) => Category.create(categoryData);

export const updateOwned = (id, userId, changes) =>
  Category.findOneAndUpdate({ _id: id, userId }, changes, {
    returnDocument: 'after',
    runValidators: true,
  });

export const deleteOwned = (id, userId) => Category.deleteOne({ _id: id, userId });

// Puts back a category exactly as it was, with the same id.
export const restore = (category) => Category.create(category.toObject());

export const hasDefaults = () => Category.exists({ userId: null });

export const createDefaults = async (categories) => {
  // Wait for the unique index, so two servers starting together cannot both add the defaults.
  await Category.init();
  await Category.insertMany(
    categories.map((category) => ({ ...category, userId: null })),
    { ordered: false }
  );
};

export const findDefaults = () =>
  Category.find({ userId: null }).collation(NAME_COLLATION).sort({ name: 1 });

export const findDefaultById = (id) => Category.findOne({ _id: id, userId: null });

export const countDefaults = (type) => Category.countDocuments({ userId: null, type });

export const countCustom = () => Category.countDocuments({ userId: { $ne: null } });
