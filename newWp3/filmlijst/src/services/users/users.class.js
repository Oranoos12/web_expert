import { MongoDBService } from '@feathersjs/mongodb'

// By default calls the standard MongoDB adapter service methods but can be customized with your own functionality.
export class UserService extends MongoDBService {}

//// instellingen voor de service: paginatie en de collectie
export const getOptions = function(app)  {
  return {
    paginate: app.get('paginate'),
    Model: app.get('mongodbClient').then(function (db) {
      return db.collection('users')
    })
  }
}
