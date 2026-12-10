import { Router } from 'express'

import * as branchesController from '../controllers/branches.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import {
  createBranchSchema,
  updateBranchSchema,
} from '../validators/branches.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('branch.read'), branchesController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('branch.create'),
  validate(createBranchSchema),
  branchesController.create,
)
router.patch(
  '/:id',
  requireAuth,
  requirePermission('branch.update'),
  validate(updateBranchSchema),
  branchesController.update,
)
router.delete('/:id', requireAuth, requirePermission('branch.delete'), branchesController.remove)

export default router
