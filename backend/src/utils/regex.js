// Lets text from a user be searched for literally: "a.b" does not match "axb".
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
