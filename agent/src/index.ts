import 'dotenv/config'
import { env } from './shared/env';
import express from 'express'
import cors from 'cors'
import { searchRouter } from './routes/search_lcel';

const app = express();

app.use(
    cors({
        origin: [env.ALLOWED_ORIGIN, 'http://localhost:3000/']
    })
)

app.use(express.json())

app.use('/search', searchRouter)

const port = Number(process.env.PORT ?? 5000)

app.listen(port, () => {
    console.log("SERVER IS NOW RUNNING ON PORT " + port)
})