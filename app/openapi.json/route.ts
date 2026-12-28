import { openapi } from '@/lib/public-api.ts';
import { cached, CORS } from '@/lib/respond.ts';

export const GET = (req: Request) => cached(req, JSON.stringify(openapi()), 'application/json; charset=utf-8', { headers: CORS });
