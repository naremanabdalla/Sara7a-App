import express from 'express'
import bootstrap from './src/app.controller.js'
import { PORT } from './config/config.service.js'

const app = express()
const port = PORT || 3000

let isReady = false
let initError = null

const initPromise = bootstrap(app, express)
  .then(() => {
    isReady = true
  })
  .catch((err) => {
    initError = err
    console.error('Bootstrap error:', err)
  })

app.use(async (req, res, next) => {
  await initPromise
  if (initError) {
    return res.status(500).json({ message: 'Init failed', error: initError.message, stack: initError.stack })
  }
  next()
})

if (process.env.NODE_ENV !== 'production') {
  initPromise.then(() => {
    app.listen(port, () => console.log(`Example app listening on port ${port}!`))
  })
}

export default app