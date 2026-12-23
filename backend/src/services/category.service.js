import { defaultCategories } from '../config/defaultCategories.js';
import * as budgetRepository from '../repositories/budget.repository.js';
import * as categoryRepository from '../repositories/category.repository.js';
import * as transactionRepository from '../repositories/transaction.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { isDuplicateKeyError } from '../utils/mongoErrors.js';

const toPublicCategory = ({ id, name, type, icon, userId }) => ({
  id,
  name,
  type,
  icon,
  isDefault: userId === null,
});

const nameTakenError = (type) => {
  const message = `You already have an ${type} category with this name`;
  return new ApiError(409, message, [{ field: 'name', message }]);
};

// Two identical names in one list would be confusing, so defaults count as taken as well.
const ensureNotDefaultName = async ({ type, name }) => {
  if (await categoryRepository.defaultExists({ type, name })) {
    throw nameTakenError(type);
  }
};

// Finds a category the user may change. Other users' categories look as if they do not exist.
const getOwnCategory = async (id, userId) => {
  const category = await categoryRepository.findVisibleById(id, userId);

  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  if (category.userId === null) {
    throw new ApiError(403, 'Default categories cannot be changed');
  }

  return category;
};

export const listCategories = async (userId, filter) => {
  const categories = await categoryRepository.findVisible(userId, filter);
  return categories.map(toPublicCategory);
};

export const createCategory = async (userId, { name, type, icon }) => {
  await ensureNotDefaultName({ type, name });

  try {
    return toPublicCategory(await categoryRepository.createCategory({ userId, name, type, icon }));
  } catch (error) {
    throw isDuplicateKeyError(error) ? nameTakenError(type) : error;
  }
};

export const updateCategory = async (id, userId, changes) => {
  const { type } = await getOwnCategory(id, userId);

  if (changes.name) {
    await ensureNotDefaultName({ type, name: changes.name });
  }

  let updated;
  try {
    updated = await categoryRepository.updateOwned(id, userId, changes);
  } catch (error) {
    throw isDuplicateKeyError(error) ? nameTakenError(type) : error;
  }

  // Deleted by another request in the meantime.
  if (!updated) {
    throw new ApiError(404, 'Category not found');
  }
  return toPublicCategory(updated);
};

export const deleteCategory = async (id, userId) => {
  await getOwnCategory(id, userId);

  // Deleting it would leave these transactions without a category.
  const count = await transactionRepository.countByCategory(userId, id);
  if (count > 0) {
    const used = count === 1 ? '1 transaction uses' : `${count} transactions use`;
    throw new ApiError(409, `${used} this category. Give them another category first.`);
  }

  // A budget means nothing without its category.
  await budgetRepository.deleteByCategory(userId, id);
  await categoryRepository.deleteOwned(id, userId);
};

// Adds the default categories to a new database. Existing defaults are left as they are.
export const ensureDefaultCategories = async () => {
  if (await categoryRepository.hasDefaults()) return;

  try {
    await categoryRepository.createDefaults(defaultCategories);
    console.log('Default categories added');
  } catch (error) {
    // Another server added them at the same moment.
    if (!isDuplicateKeyError(error)) throw error;
  }
};
