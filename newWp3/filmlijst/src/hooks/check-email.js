// Before hook: een email mag maar 1 keer geregistreerd worden
import { Conflict } from '@feathersjs/errors'

export const checkEmail = async function (context) {
  // zoek een user met hetzelfde email
  const result = await context.app.service('users').find({
    query: { email: context.data.email }
  })
  if (result.total > 0) {
    throw new Conflict('Dit email bestaat al')
  }
  return context
}