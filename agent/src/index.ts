import { env } from './shared/env';
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { searchRouter } from './routes/search_lcel';

const app = express();

app.use(
    cors({
        origin: process.env.ALLOWED_ORIGIN
    })
)

app.use(express.json())

app.use('/search', searchRouter)

const port = process.env.PORT

app.listen(port, () => {
    console.log("SERVER IS NOW RUNNING ON PORT " + port)
})