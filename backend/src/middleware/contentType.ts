import { Request, Response, NextFunction } from 'express'

export function requireJson(req: Request, res: Response, next: NextFunction): void {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const ct = req.headers['content-type'] ?? ''
    if (!ct.includes('application/json')) {
      res.status(415).json({ error: 'Content-Type must be application/json' })
      return
    }
  }
  next()
}
