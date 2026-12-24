// Schema's voor users: hoe ziet een user eruit en wat wordt gecontroleerd
import { resolve } from '@feathersjs/schema'
import { Type, getValidator, querySyntax } from '@feathersjs/typebox'
import { ObjectIdSchema } from '@feathersjs/typebox'
import { passwordHash } from '@feathersjs/authentication-local'
import { dataValidator, queryValidator } from '../../validators.js'

// hoofdschema: zo staat een user in de databank
export const userSchema = Type.Object(
  {
    _id: ObjectIdSchema(),
    email: Type.String({ format: 'email' }),
    password: Type.Optional(Type.String({ minLength: 6 })),
    permissions: Type.Optional(Type.Array(Type.String()))
  },
  { $id: 'User', additionalProperties: false }
)
export const userValidator = getValidator(userSchema, dataValidator)
export const userResolver = resolve({})

// wat de buitenwereld ziet: nooit het wachtwoord
export const userExternalResolver = resolve({
  password: async function () {
    return undefined
  }
})

// registreren (create): email, wachtwoord en (enkel intern) de rol
export const userDataSchema = Type.Pick(userSchema, ['email', 'password', 'permissions'], {
  $id: 'UserData'
})
export const userDataValidator = getValidator(userDataSchema, dataValidator)
export const userDataResolver = resolve({
  // het wachtwoord wordt gehasht voor het in de databank komt
  password: passwordHash({ strategy: 'local' }),
  // wie zich registreert via REST of socket is altijd een gewone user
  permissions: async function (value, user, context) {
    if (context.params.provider) {
      return ['user']
    }
    return value
  }
})

// aanpassen (patch): email en/of wachtwoord, NIET de rol
export const userPatchSchema = Type.Partial(Type.Pick(userSchema, ['email', 'password']), {
  $id: 'UserPatch'
})
export const userPatchValidator = getValidator(userPatchSchema, dataValidator)
export const userPatchResolver = resolve({
  password: passwordHash({ strategy: 'local' })
})

// zoeken (query): op _id en email
export const userQueryProperties = Type.Pick(userSchema, ['_id', 'email'])
export const userQuerySchema = Type.Intersect(
  [querySyntax(userQueryProperties), Type.Object({}, { additionalProperties: false })],
  { additionalProperties: false }
)
export const userQueryValidator = getValidator(userQuerySchema, queryValidator)
export const userQueryResolver = resolve({
  // een ingelogde user ziet alleen zichzelf
  _id: async function (value, user, context) {
    if (context.params.user) {
      return context.params.user._id
    }
    return value
  }
})