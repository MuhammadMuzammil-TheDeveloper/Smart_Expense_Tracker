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
  const { type, name } = await getOwnCategory(id, userId);

  // An admin may have added a default with this name later. The user can still keep the old name.
  if (changes.name && changes.name.toLowerCase() !== name.toLowerCase()) {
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

// The functions below are for admins. They change the default categories, which all users share.

const defaultNameTakenError = (type) => {
  const message = `There is already a default ${type} category with this name`;
  return new ApiError(409, message, [{ field: 'name', message }]);
};

const toAdminCategory = (category, transactionCount) => ({
  ...toPublicCategory(category),
  transactionCount,
});

// With the number of transactions of all users in each category.
export const listDefaultCategories = async () => {
  const categories = await categoryRepository.findDefaults();
  const counts = await transactionRepository.countByCategories(categories.map(({ _id }) => _id));
  return categories.map((category) =>
    toAdminCategory(category, counts.find(({ _id }) => String(_id) === category.id)?.count ?? 0)
  );
};

export const createDefaultCategory = async ({ name, type, icon }) => {
  try {
    const category = await categoryRepository.createCategory({ userId: null, name, type, icon });
    return toAdminCategory(category, 0);
  } catch (error) {
    throw isDuplicateKeyError(error) ? defaultNameTakenError(type) : error;
  }
};

export const updateDefaultCategory = async (id, changes) => {
  // Custom categories belong to their users, so for an admin they do not exist.
  const category = await categoryRepository.findDefaultById(id);
  if (!category) throw new ApiError(404, 'Category not found');

  let updated;
  try {
    updated = await categoryRepository.updateOwned(id, null, changes);
  } catch (error) {
    throw isDuplicateKeyError(error) ? defaultNameTakenError(category.type) : error;
  }
  if (!updated) throw new ApiError(404, 'Category not found');

  const [entry] = await transactionRepository.countByCategories([updated._id]);
  return toAdminCategory(updated, entry?.count ?? 0);
};

export const deleteDefaultCategory = async (id) => {
  const category = await categoryRepository.findDefaultById(id);
  if (!category) throw new ApiError(404, 'Category not found');

  const [[transactions], hasBudget, sameType] = await Promise.all([
    transactionRepository.countByCategories([category._id]),
    budgetRepository.existsForCategory(id),
    categoryRepository.countDefaults(category.type),
  ]);
  if (transactions || hasBudget) {
    throw new ApiError(409, 'Users have transactions or budgets in this category, so it must stay.');
  }
  // New users need something to choose from.
  if (sameType === 1) {
    throw new ApiError(409, `Keep at least one default ${category.type} category.`);
  }

  await categoryRepository.deleteOwned(id, null);
};
