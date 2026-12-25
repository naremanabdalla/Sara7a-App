import express from 'express'
import bootstrap from './src/app.controller.js'
import { PORT } from './config/config.service.js'

const app = express()
const port = PORT || 3000

const initPromise = bootstrap(app, express).catch((err) => {
  console.error('Bootstrap error:', err)
  throw err
})

if (process.env.NODE_ENV !== 'production') {
  initPromise.then(() => {
    app.listen(port, () => console.log(`Example app listening on port ${port}!`))
  })
}

export default app