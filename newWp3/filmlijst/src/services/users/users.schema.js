// Schema's voor films: 3 velden met validatie
import { resolve } from '@feathersjs/schema'
import { Type, getValidator, querySyntax } from '@feathersjs/typebox'
import { ObjectIdSchema } from '@feathersjs/typebox'
import { dataValidator, queryValidator } from '../../validators.js'

// hoofdschema: zo staat een film in de databank
export const filmSchema = Type.Object(
  {
    _id: ObjectIdSchema(),
    titel: Type.String({ minLength: 2, maxLength: 100 }),
    jaar: Type.Integer({ minimum: 1900, maximum: 2030 }),
    score: Type.Integer({ minimum: 1, maximum: 10 }),
    userId: Type.String({ objectid: true })
  },
  { $id: 'Film', additionalProperties: false }
)
export const filmValidator = getValidator(filmSchema, dataValidator)
export const filmResolver = resolve({})
export const filmExternalResolver = resolve({})

// toevoegen (create): titel, jaar en score zijn verplicht
export const filmDataSchema = Type.Pick(filmSchema, ['titel', 'jaar', 'score'], {
  $id: 'FilmData'
})
export const filmDataValidator = getValidator(filmDataSchema, dataValidator)
export const filmDataResolver = resolve({
  // userId komt uit het token van de ingelogde user
  userId: async function (value, film, context) {
    return context.params.user._id
  }
})

// aanpassen (patch): dezelfde velden, maar niet verplicht
export const filmPatchSchema = Type.Partial(Type.Pick(filmSchema, ['titel', 'jaar', 'score']), {
  $id: 'FilmPatch'
})
export const filmPatchValidator = getValidator(filmPatchSchema, dataValidator)
export const filmPatchResolver = resolve({})

// zoeken (query): op deze velden mag je zoeken
export const filmQueryProperties = Type.Pick(filmSchema, ['_id', 'titel', 'jaar', 'score', 'userId'])
export const filmQuerySchema = Type.Intersect(
  [querySyntax(filmQueryProperties), Type.Object({}, { additionalProperties: false })],
  { additionalProperties: false }
)
export const filmQueryValidator = getValidator(filmQuerySchema, queryValidator)
export const filmQueryResolver = resolve({
  userId: async function (value, query, context) {
    const user = context.params.user
    // een admin ziet alle films
    if (user && user.permissions && user.permissions.includes('admin')) {
      return value
    }
    // een gewone user ziet en wijzigt alleen zijn eigen films
    if (user) {
      return user._id
    }
    return value
  }
})