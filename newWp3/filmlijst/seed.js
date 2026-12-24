// Seed: maakt 1 admin aan (de gegevens staan in config/default.json)
import { app } from './src/app.js'

async function seed() {
  const admin = app.get('admin')
  // bestaat de admin al? dan niets doen
  const result = await app.service('users').find({ query: { email: admin.email } })
  if (result.total > 0) {
    console.log('admin bestaat al')
  } else {
    // intern aanmaken (zonder provider), dus de rol 'admin' blijft staan
    await app.service('users').create({
      email: admin.email,
      password: admin.password,
      permissions: ['admin']
    })
    console.log('admin aangemaakt: ' + admin.email)
  }
  process.exit(0)
}

seed()