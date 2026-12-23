// Changes a user's role. Registration always creates a USER, so this is how the first ADMIN is made.
// Usage (from the backend folder): node scripts/setRole.js someone@example.com ADMIN
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { ROLES } from '../src/models/user.model.js';
import { updateRole } from '../src/repositories/user.repository.js';

const [email, role] = process.argv.slice(2);

if (!email || !Object.values(ROLES).includes(role)) {
  console.error('Usage: node scripts/setRole.js <email> <USER|ADMIN>');
  process.exit(1);
}

try {
  await connectDatabase();
  const user = await updateRole(email.toLowerCase(), role);

  if (user) {
    console.log(`${user.email} is now ${user.role}`);
  } else {
    console.error(`No account found for ${email}`);
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
