import { isIP } from 'node:net';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import Joi from 'joi';

// Load backend/.env no matter which folder the command is run from.
const envFilePath = fileURLToPath(new URL('../../.env', import.meta.url));
dotenv.config({ path: envFilePath, quiet: true });

// Checks the shape of the URI without ever printing it, because it contains a password.
const validateMongoUri = (value, helpers) => {
  if (/[<>]/.test(value)) {
    return helpers.message(
      'MONGODB_URI still contains a <placeholder>. Replace it, including the < and > characters.'
    );
  }

  if (!/^mongodb(\+srv)?:\/\/[^/]+/.test(value)) {
    return helpers.message('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }

  // Without a database name, MongoDB silently uses a database called "test".
  if (!/^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(value)) {
    return helpers.message(
      'MONGODB_URI has no database name. Add /smart_expense_tracker after the host, before any "?".'
    );
  }

  return value;
};

// "8.8.8.8, 1.1.1.1" becomes ['8.8.8.8', '1.1.1.1']
const parseDnsServers = (value, helpers) => {
  const servers = value.split(',').map((server) => server.trim());
  return servers.every(isIP)
    ? servers
    : helpers.message('DNS_SERVERS must be IP addresses separated by commas, such as 8.8.8.8');
};

const requiredWithSmtp = Joi.string()
  .empty('')
  .when('SMTP_HOST', { is: Joi.exist(), then: Joi.required() });

const envSchema = Joi.object({
  // Set by Vercel itself, which also chooses the port.
  VERCEL: Joi.string().empty(''),
  PORT: Joi.number()
    .port()
    .empty('')
    .when('VERCEL', { not: Joi.exist(), then: Joi.required() }),
  NODE_ENV: Joi.string().valid('development', 'test', 'production').required(),
  MONGODB_URI: Joi.string().trim().required().custom(validateMongoUri),
  // Only needed when Node.js cannot read the DNS settings of the computer.
  DNS_SERVERS: Joi.string().empty('').custom(parseDnsServers),
  // Browsers send the origin without a path or trailing slash, so store it the same way.
  CLIENT_URL: Joi.string()
    .trim()
    .uri({ scheme: ['http', 'https'] })
    .required()
    .custom((value) => new URL(value).origin),
  // How many proxies of the hosting service stand between a visitor and this server.
  TRUST_PROXY_HOPS: Joi.number().integer().min(1).max(5).empty('').default(1),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string()
    .pattern(/^[1-9]\d*[mhd]$/)
    .empty('')
    .default('1d')
    .messages({ 'string.pattern.base': 'JWT_EXPIRES_IN must look like 30m, 12h or 1d' }),

  // Without an email account the app runs, but nobody can reset a forgotten password. Once
  // SMTP_HOST is set, the rest is needed too.
  SMTP_HOST: Joi.string().empty(''),
  SMTP_PORT: Joi.number().port().empty('').default(587),
  SMTP_USER: requiredWithSmtp,
  SMTP_PASS: requiredWithSmtp,
  EMAIL_FROM: requiredWithSmtp,
})
  .unknown(true)
  .messages({
    'any.required': '{#label} is missing',
    'string.empty': '{#label} is empty',
  })
  .prefs({ abortEarly: false, errors: { wrap: { label: false } } });

const { value, error } = envSchema.validate(process.env);

if (error) {
  console.error('Invalid environment configuration:');
  error.details.forEach(({ message }) => console.error(`  - ${message}`));
  console.error('Fix these values in backend/.env (use backend/.env.example as the template).');
  process.exit(1);
}

if (value.NODE_ENV === 'production' && !value.SMTP_HOST) {
  console.warn('SMTP_HOST is not set, so passwords cannot be reset by email.');
}

export const env = Object.freeze({
  port: value.PORT,
  nodeEnv: value.NODE_ENV,
  isProduction: value.NODE_ENV === 'production',
  // The host starts the app only when a request arrives, and may run several copies of it.
  isServerless: Boolean(value.VERCEL),
  mongodbUri: value.MONGODB_URI,
  // undefined means "use the DNS settings of the computer"
  dnsServers: value.DNS_SERVERS,
  clientUrl: value.CLIENT_URL,
  trustProxyHops: value.TRUST_PROXY_HOPS,
  jwtSecret: value.JWT_SECRET,
  jwtExpiresIn: value.JWT_EXPIRES_IN,
  // null means "no email account configured"
  smtp: value.SMTP_HOST
    ? {
        host: value.SMTP_HOST,
        port: value.SMTP_PORT,
        user: value.SMTP_USER,
        password: value.SMTP_PASS,
        from: value.EMAIL_FROM,
      }
    : null,
});
