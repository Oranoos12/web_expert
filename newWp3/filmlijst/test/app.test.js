// Testen van de app zelf: server starten en pagina's opvragen
import assert from 'assert'
import axios from 'axios'
import { app } from '../src/app.js'

const port = app.get('port')
const appUrl = 'http://' + app.get('host') + ':' + port

describe('Feathers app', function () {
  before(async function () {
    await app.listen(port)
  })

  after(async function () {
    await app.teardown()
  })

  it('toont de startpagina (frontend)', async function () {
    const response = await axios.get(appUrl)
    assert.ok(response.data.indexOf('Filmlijst') !== -1)
  })

  it('geeft een 404 als JSON bij een onbekende url', async function () {
    let status = 0
    let naam = ''
    try {
      await axios.get(appUrl + '/bestaat/niet', { responseType: 'json' })
    } catch (error) {
      status = error.response.status
      naam = error.response.data.name
    }
    assert.strictEqual(status, 404)
    assert.strictEqual(naam, 'NotFound')
  })

  it('geeft 401 bij GET /films zonder token', async function () {
    let status = 0
    try {
      await axios.get(appUrl + '/films')
    } catch (error) {
      status = error.response.status
    }
    assert.strictEqual(status, 401)
  })
})