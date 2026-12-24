// // For more information about this file see https://dove.feathersjs.com/guides/cli/service.schemas.html
import { resolve } from '@feathersjs/schema'
import { Type, getValidator, querySyntax } from '@feathersjs/typebox'
import { ObjectIdSchema } from '@feathersjs/typebox'
import { dataValidator, queryValidator } from '../../validators.js'

// Main data model schema
export const filmSchema = Type.Object(
  {
    _id: ObjectIdSchema(),
    text: Type.String()
  },
  { $id: 'Film', additionalProperties: false }
)
export const filmValidator = getValidator(filmSchema, dataValidator)
export const filmResolver = resolve({})

export const filmExternalResolver = resolve({})

// Schema for creating new entries
export const filmDataSchema = Type.Pick(filmSchema, ['text'], {
  $id: 'FilmData'
})
export const filmDataValidator = getValidator(filmDataSchema, dataValidator)
export const filmDataResolver = resolve({})

// Schema for updating existing entries
export const filmPatchSchema = Type.Partial(filmSchema, {
  $id: 'FilmPatch'
})
export const filmPatchValidator = getValidator(filmPatchSchema, dataValidator)
export const filmPatchResolver = resolve({})

// Schema for allowed query properties
export const filmQueryProperties = Type.Pick(filmSchema, ['_id', 'text'])
export const filmQuerySchema = Type.Intersect(
  [
    querySyntax(filmQueryProperties),
    // Add additional query properties here
    Type.Object({}, { additionalProperties: false })
  ],
  { additionalProperties: false }
)
export const filmQueryValidator = getValidator(filmQuerySchema, queryValidator)
export const filmQueryResolver = resolve({})
