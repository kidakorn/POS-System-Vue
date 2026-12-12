import { Router } from 'express'

import * as reportsController from '../controllers/reports.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'

const router = Router()

router.get('/dashboard', requireAuth, requirePermission('dashboard.view'), reportsController.dashboard)
router.get('/sales', requireAuth, requirePermission('report.view'), reportsController.salesReport)

export default router
