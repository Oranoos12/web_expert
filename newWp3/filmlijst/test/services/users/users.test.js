// Testen van de users service: registreren, validatie en rollen
import assert from 'assert'
import { app } from '../../../src/app.js'

describe('users service', function () {
  let user

  // na de testen: de test-user opruimen
  after(async function () {
    await app.service('users').remove(user._id)
  })

  it('is geregistreerd', function () {
    assert.ok(app.service('users'))
  })

  it('registreren via REST geeft altijd de rol user', async function () {
    // ook als iemand zelf admin probeert mee te sturen
    user = await app.service('users').create(
      { email: 'kim@test.be', password: 'kim123', permissions: ['admin'] },
      { provider: 'rest' }
    )
    assert.deepStrictEqual(user.permissions, ['user'])
  })

  it('geeft 409 bij een email dat al bestaat', async function () {
    let naam = ''
    try {
      await app.service('users').create({ email: 'kim@test.be', password: 'kim123' })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'Conflict')
  })

  it('geeft 400 bij een fout email', async function () {
    let naam = ''
    try {
      await app.service('users').create({ email: 'geen-email', password: 'kim123' })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'BadRequest')
  })

  it('geeft 400 bij een te kort wachtwoord', async function () {
    let naam = ''
    try {
      await app.service('users').create({ email: 'tom@test.be', password: '123' })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'BadRequest')
  })
})