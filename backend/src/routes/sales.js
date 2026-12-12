import { Router } from 'express'

import * as salesController from '../controllers/sales.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createSaleSchema, returnSaleSchema } from '../validators/sales.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('sale.read'), salesController.list)
router.get('/:id', requireAuth, requirePermission('sale.read'), salesController.get)
router.post(
  '/',
  requireAuth,
  requirePermission('sale.create'),
  validate(createSaleSchema),
  salesController.checkout,
)
router.post('/:id/cancel', requireAuth, requirePermission('sale.cancel'), salesController.cancel)
router.post(
  '/:id/return',
  requireAuth,
  requirePermission('sale.refund'),
  validate(returnSaleSchema),
  salesController.returnSale,
)

export default router
