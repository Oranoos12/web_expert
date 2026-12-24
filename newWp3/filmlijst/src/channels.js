// Kanalen: bepalen wie welke real-time events (sockets) krijgt
import '@feathersjs/transport-commons'

export const channels = function (app) {
  // nieuwe socket-verbinding: eerst in het kanaal 'anonymous'
  app.on('connection', function (connection) {
    app.channel('anonymous').join(connection)
  })

  // na het inloggen via een socket
  app.on('login', function (authResult, params) {
    const connection = params.connection
    // bij inloggen via REST is er geen socket-verbinding
    if (connection) {
      app.channel('anonymous').leave(connection)
      app.channel('authenticated').join(connection)
    }
  })

  // voorlopig: alle events naar alle ingelogde users
  app.publish(function (data, context) {
    return app.channel('authenticated')
  })
}
