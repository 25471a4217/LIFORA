import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/database.js';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: string; email: string; name: string; status: string };
    }
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Missing authorization token' } });
  }

  const token = authHeader.replace('Bearer ', '').trim();
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as { userId: string; role: string };
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid token' } });
    }
    if (user.status === 'SUSPENDED') {
      return res.status(403).json({ success: false, error: { code: 'ACCOUNT_SUSPENDED', message: 'Your account has been suspended by an administrator.' } });
    }
    req.user = { id: user.id, role: user.role, email: user.email, name: user.name, status: user.status };
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or expired token' } });
  }
}

export function authorizeAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
    return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied: Admin permissions required' } });
  }
  next();
}

export function authorizeSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied: Super Admin permissions required' } });
  }
  next();
}

export function authorizeStudent(req: Request, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'STUDENT' && req.user.role !== 'USER')) {
    return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied: Student access only' } });
  }
  next();
}
