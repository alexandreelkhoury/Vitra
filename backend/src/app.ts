import express from 'express'
import cors from 'cors'
import { auth } from './middleware/auth'
import { errorHandler } from './middleware/errorHandler'
import { limiter, writeLimiter } from './middleware/rateLimiter'
import { requireJson } from './middleware/contentType'
import { mealsRouter } from './routes/meals'
import { supplementsRouter } from './routes/supplements'
import { cigarettesRouter } from './routes/cigarettes'
import { weightRouter } from './routes/weight'
import { stepsRouter } from './routes/steps'
import { profileRouter } from './routes/profile'
import { analyticsRouter } from './routes/analytics'
import { mealTemplatesRouter } from './routes/mealTemplates'
import { goalsRouter } from './routes/goals'
import { waterRouter } from './routes/water'

const app = express()

app.use(cors({ origin: process.env.ALLOWED_ORIGIN ?? '*', credentials: true }))
app.use(express.json())
app.use(limiter)
app.use(requireJson)

app.get('/health', (_req, res) => res.json({ ok: true }))

app.use(auth)

// Read routes
app.use('/meals',          mealsRouter)
app.use('/supplements',    supplementsRouter)
app.use('/cigarettes',     cigarettesRouter)
app.use('/weight',         weightRouter)
app.use('/steps',          stepsRouter)
app.use('/profile',        profileRouter)
app.use('/analytics',      analyticsRouter)
app.use('/meal-templates', mealTemplatesRouter)
app.use('/goals',          goalsRouter)
app.use('/water',          waterRouter)

// Extra write protection on mutation-heavy endpoints
app.use(['/meals', '/supplements', '/cigarettes', '/weight', '/steps', '/water', '/meal-templates'], writeLimiter)

app.use(errorHandler)

export { app }
