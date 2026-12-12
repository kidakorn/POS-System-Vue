import { Router } from 'express'

import * as paymentMethodsController from '../controllers/payment-methods.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'

const router = Router()

router.get('/', requireAuth, requirePermission('sale.create'), paymentMethodsController.list)

export default router
