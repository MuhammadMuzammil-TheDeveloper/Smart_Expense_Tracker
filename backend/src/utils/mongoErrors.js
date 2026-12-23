const DUPLICATE_KEY_CODE = 11000;

// True when a write was refused because a unique index already holds the same value.
export const isDuplicateKeyError = (error) => error.code === DUPLICATE_KEY_CODE;
