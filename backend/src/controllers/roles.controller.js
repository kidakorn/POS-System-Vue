import * as rolesService from '../services/roles.service.js'

export async function list(req, res) {
  const roles = await rolesService.listRoles(req.user.organizationId)
  res.json(roles)
}

export async function create(req, res) {
  const role = await rolesService.createRole(req.user.organizationId, req.body)
  res.status(201).json(role)
}

export async function update(req, res) {
  const role = await rolesService.updateRole(req.params.id, req.body)
  res.json(role)
}

export async function remove(req, res) {
  await rolesService.removeRole(req.params.id)
  res.status(204).send()
}
