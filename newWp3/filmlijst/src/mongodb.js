// Verbinding met MongoDB (de URL staat in config/default.json)
import { MongoClient } from 'mongodb'

export const mongodb = function (app) {
  const connection = app.get('mongodb')
  // de naam van de databank is het stuk na de / in de URL
  const database = new URL(connection).pathname.substring(1)
  const mongoClient = MongoClient.connect(connection).then(function (client) {
    return client.db(database)
  })

  // de services halen later de databank op met app.get('mongodbClient')
  app.set('mongodbClient', mongoClient)
}