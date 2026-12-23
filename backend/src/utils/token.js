import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ALGORITHM = 'HS256';

export const createAccessToken = (user) =>
  jwt.sign({ tokenVersion: user.tokenVersion }, env.jwtSecret, {
    algorithm: ALGORITHM,
    subject: user.id,
    expiresIn: env.jwtExpiresIn,
  });

// Throws when the token is expired, altered or signed with another secret.
export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] });

export const createResetToken = () => randomBytes(32).toString('hex');

// Only the hash is stored, so a leaked database does not reveal usable reset links.
export const hashResetToken = (token) => createHash('sha256').update(token).digest('hex');
