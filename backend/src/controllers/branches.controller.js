import * as branchesService from '../services/branches.service.js'

export async function list(req, res) {
  const branches = await branchesService.listBranches(req.user.organizationId)
  res.json(branches)
}

export async function create(req, res) {
  const branch = await branchesService.createBranch(req.user.organizationId, req.body)
  res.status(201).json(branch)
}

export async function update(req, res) {
  const branch = await branchesService.updateBranch(req.params.id, req.body)
  res.json(branch)
}

export async function remove(req, res) {
  await branchesService.removeBranch(req.params.id)
  res.status(204).send()
}
