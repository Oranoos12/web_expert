// De films service: standaard CRUD op de collectie 'films' in MongoDB
import { MongoDBService } from '@feathersjs/mongodb'

export class FilmService extends MongoDBService {}

// instellingen voor de service: paginatie en de collectie
export const getOptions = function (app) {
  return {
    paginate: app.get('paginate'),
    Model: app.get('mongodbClient').then(function (db) {
      return db.collection('films')
    })
  }
}