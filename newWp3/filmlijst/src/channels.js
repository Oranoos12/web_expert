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
      const user = authResult.user
      app.channel('anonymous').leave(connection)
      app.channel('authenticated').join(connection)
      // elke user krijgt een eigen kanaal, bv. user-6570...
      app.channel('user-' + user._id).join(connection)
      // een admin komt ook in het kanaal 'admins'
      if (user.permissions && user.permissions.includes('admin')) {
        app.channel('admins').join(connection)
      }
    }
  })

  // events van films gaan naar de eigenaar van de film en naar alle admins
  app.service('films').publish(function (film, context) {
    return [app.channel('user-' + film.userId), app.channel('admins')]
  })
}
