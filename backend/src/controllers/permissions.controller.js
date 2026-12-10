import * as permissionsService from '../services/permissions.service.js'

export async function list(req, res) {
  const permissions = await permissionsService.listPermissions()
  res.json(permissions)
}
