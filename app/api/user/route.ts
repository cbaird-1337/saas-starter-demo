import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// VULNERABLE: Adding SQL injection vulnerability to existing endpoint
export async function GET() {
  const user = await getUser();
  
  // VULNERABLE: Direct SQL query with no parameterization
  const userId = user?.id || 1;
  const query = `SELECT * FROM users WHERE id = ${userId}`;
  const result = await db.query(query);
  
  return Response.json(result);
}
