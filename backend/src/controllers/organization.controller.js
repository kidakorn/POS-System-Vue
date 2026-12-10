import * as organizationService from '../services/organization.service.js'

export async function get(req, res) {
  const org = await organizationService.getOrganization(req.user.organizationId)
  res.json(org)
}

export async function update(req, res) {
  const org = await organizationService.updateOrganization(req.user.organizationId, req.body)
  res.json(org)
}
