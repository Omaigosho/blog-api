import "dotenv/config"
import express from "express"
import cors from "cors"

//routes
import usersRouter from "./routes/users.js"
import postsRouter from "./routes/posts.js"

const app = express();

//Middlewares
app.use( cors( { origin: "http://localhost:5173" } ) )
app.use( express.json() );

//Routes
app.get( "/api/health", ( req, res ) => res.json( { ok: true } ) );

app.use( "/api/users", usersRouter );
app.use( "/api/posts", postsRouter );

const port = process.env.PORT || 3000;
app.listen( port, () => {
    console.log( `API escuchando en http://localhost:${port}` );
} );