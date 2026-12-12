import { Router } from 'express'

import * as purchaseOrdersController from '../controllers/purchase-orders.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createPurchaseOrderSchema } from '../validators/purchase-orders.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('purchase.read'), purchaseOrdersController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('purchase.create'),
  validate(createPurchaseOrderSchema),
  purchaseOrdersController.create,
)
router.post(
  '/:id/receive',
  requireAuth,
  requirePermission('purchase.update'),
  purchaseOrdersController.receive,
)

export default router
