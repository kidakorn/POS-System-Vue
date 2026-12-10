import * as usersService from '../services/users.service.js'

export async function list(req, res) {
  const users = await usersService.listUsers(req.user.organizationId, {
    search: req.query.search,
  })
  res.json(users)
}

export async function create(req, res) {
  const user = await usersService.createUser(req.user.organizationId, req.body)
  res.status(201).json(user)
}

export async function update(req, res) {
  const user = await usersService.updateUser(req.params.id, req.body)
  res.json(user)
}

export async function remove(req, res) {
  await usersService.removeUser(req.params.id, req.user.id)
  res.status(204).send()
}
