// Testen van de films service: validatie, eigen films en rollen
import assert from 'assert'
import { app } from '../../../src/app.js'

describe('films service', function () {
  let jan
  let piet
  let admin
  let film

  // voor de testen: 2 gewone users en 1 admin aanmaken
  before(async function () {
    jan = await app.service('users').create({ email: 'jan@test.be', password: 'jan123' })
    piet = await app.service('users').create({ email: 'piet@test.be', password: 'piet123' })
    admin = await app.service('users').create({
      email: 'baas@test.be',
      password: 'baas123',
      permissions: ['admin']
    })
  })

  // na de testen: de users opruimen (de film is al verwijderd in de laatste test)
  after(async function () {
    await app.service('users').remove(jan._id)
    await app.service('users').remove(piet._id)
    await app.service('users').remove(admin._id)
  })

  it('is geregistreerd', function () {
    assert.ok(app.service('films'))
  })

  it('maakt een film aan met userId van de ingelogde user', async function () {
    film = await app.service('films').create({ titel: 'Inception', jaar: 2010, score: 9 }, { user: jan })
    assert.strictEqual(film.titel, 'Inception')
    assert.strictEqual(film.jaar, 2010)
    assert.strictEqual(film.score, 9)
    assert.strictEqual(film.userId.toString(), jan._id.toString())
  })

  it('geeft 400 bij een te korte titel', async function () {
    let naam = ''
    try {
      await app.service('films').create({ titel: 'X', jaar: 2010, score: 9 }, { user: jan })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'BadRequest')
  })

  it('geeft 400 bij een fout jaar', async function () {
    let naam = ''
    try {
      await app.service('films').create({ titel: 'Oud', jaar: 1800, score: 9 }, { user: jan })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'BadRequest')
  })

  it('geeft 400 bij een score boven 10', async function () {
    let naam = ''
    try {
      await app.service('films').create({ titel: 'Te goed', jaar: 2010, score: 11 }, { user: jan })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'BadRequest')
  })

  it('geeft 401 zonder token', async function () {
    let naam = ''
    try {
      await app.service('films').find({ provider: 'rest' })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'NotAuthenticated')
  })

  it('een user ziet alleen zijn eigen films', async function () {
    const resultJan = await app.service('films').find({ user: jan })
    const resultPiet = await app.service('films').find({ user: piet })
    assert.strictEqual(resultJan.total, 1)
    assert.strictEqual(resultPiet.total, 0)
  })

  it('haalt een film op met id', async function () {
    const gevonden = await app.service('films').get(film._id, { user: jan })
    assert.strictEqual(gevonden.titel, 'Inception')
  })

  it('een andere user kan de film niet ophalen (404)', async function () {
    let naam = ''
    try {
      await app.service('films').get(film._id, { user: piet })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'NotFound')
  })

  it('past de score aan', async function () {
    const aangepast = await app.service('films').patch(film._id, { score: 8 }, { user: jan })
    assert.strictEqual(aangepast.score, 8)
  })

  it('een admin ziet alle films', async function () {
    const result = await app.service('films').find({ user: admin })
    assert.ok(result.total >= 1)
  })

  it('een gewone user mag geen film verwijderen (403)', async function () {
    let naam = ''
    try {
      await app.service('films').remove(film._id, { user: jan })
    } catch (error) {
      naam = error.name
    }
    assert.strictEqual(naam, 'Forbidden')
  })

  it('een admin mag een film verwijderen', async function () {
    await app.service('films').remove(film._id, { user: admin })
    const result = await app.service('films').find({ user: jan })
    assert.strictEqual(result.total, 0)
  })
})