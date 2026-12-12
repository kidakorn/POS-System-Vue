import { Router } from 'express'

import * as salesController from '../controllers/sales.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createSaleSchema } from '../validators/sales.schema.js'

const router = Router()

router.post(
  '/',
  requireAuth,
  requirePermission('sale.create'),
  validate(createSaleSchema),
  salesController.checkout,
)

export default router
