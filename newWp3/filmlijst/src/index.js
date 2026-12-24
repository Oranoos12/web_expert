import { app } from './app.js'
import { logger } from './logger.js'

const port = app.get('port')
const host = app.get('host')

// fouten die niemand opvangt tonen we in de log
process.on('unhandledRejection', function (reason) {
  logger.error('Unhandled Rejection %O', reason)
})

// de server starten
app.listen(port).then(function () {
  logger.info('Feathers app luistert op http://' + host + ':' + port)
})
