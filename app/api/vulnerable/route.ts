import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// This endpoint contains multiple security vulnerabilities for testing CodeQL

// 1. SQL Injection vulnerability - directly using user input in query without sanitization
export async function GET(request: Request) {
  const url = new URL(request.url);
  const userId = url.searchParams.get('userId');
  
  // VULNERABLE: Direct string concatenation in SQL query
  const query = `SELECT * FROM users WHERE id = ${userId}`;
  const user = await db.query(query);
  
  return Response.json(user);
}

// 2. Hardcoded credentials
const ADMIN_PASSWORD = 'admin123'; // VULNERABLE: Hardcoded password

// 3. Path traversal vulnerability
export async function POST(request: Request) {
  const { filePath } = await request.json();
  
  // VULNERABLE: No validation of filePath parameter
  const fullPath = `/app/data/${filePath}`;
  const fileContent = await Deno.readTextFile(fullPath);
  
  return Response.json({ content: fileContent });
}

// 4. Command injection vulnerability
export async function PUT(request: Request) {
  const { command } = await request.json();
  
  // VULNERABLE: Executing user-provided command directly
  const output = await Deno.run({ cmd: ['sh', '-c', command] }).output();
  
  return Response.json({ result: output });
}

// 5. XSS vulnerability
export async function PATCH(request: Request) {
  const { message } = await request.json();
  
  // VULNERABLE: No sanitization of user input before including in HTML response
  const htmlResponse = `<html><body><h1>Message: ${message}</h1></body></html>`;
  
  return new Response(htmlResponse, { headers: { 'Content-Type': 'text/html' } });
}