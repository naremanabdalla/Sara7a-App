import express from 'express'

import bootstrap from './src/app.controller.js'
import { PORT } from './config/config.service.js'
const app = express()
const port = PORT

await bootstrap(app, express)
app.listen(port, () => console.log(`Example app listening on port ${port}!`))