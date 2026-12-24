// De films service registreren + de hooks
import { authenticate } from '@feathersjs/authentication'
import { hooks as schemaHooks } from '@feathersjs/schema'
import checkPermissions from 'feathers-permissions'

import {
  filmDataValidator,
  filmPatchValidator,
  filmQueryValidator,
  filmResolver,
  filmExternalResolver,
  filmDataResolver,
  filmPatchResolver,
  filmQueryResolver
} from './films.schema.js'
import { FilmService, getOptions } from './films.class.js'

export const filmPath = 'films'
export const filmMethods = ['find', 'get', 'create', 'patch', 'remove']

export * from './films.class.js'
export * from './films.schema.js'

export const film = function (app) {
  // service op /films zetten
  app.use(filmPath, new FilmService(getOptions(app)), {
    methods: filmMethods,
    events: []
  })

  app.service(filmPath).hooks({
    around: {
      // voor ALLE methodes moet je ingelogd zijn (JWT-token)
      all: [
        authenticate('jwt'),
        schemaHooks.resolveExternal(filmExternalResolver),
        schemaHooks.resolveResult(filmResolver)
      ]
    },
    before: {
      all: [schemaHooks.validateQuery(filmQueryValidator), schemaHooks.resolveQuery(filmQueryResolver)],
      find: [],
      get: [],
      // eerst valideren, daarna userId invullen
      create: [schemaHooks.validateData(filmDataValidator), schemaHooks.resolveData(filmDataResolver)],
      patch: [schemaHooks.validateData(filmPatchValidator), schemaHooks.resolveData(filmPatchResolver)],
      // alleen een admin mag een film verwijderen
      remove: [checkPermissions({ roles: ['admin'] })]
    },
    after: {
      all: []
    },
    error: {
      all: []
    }
  })
}