const express = require("express");
const crypto = require("node:crypto"); // Modulo nativo para crear Identificadores Unicos Universales (UUID)
const cors = require("cors");
const movies = require("./movies.json");
const { validateMovie, validatePartialMovie } = require("./Schemas/movies");
const PORT = process.env.PORT ?? 80;

const ACCEPTED_ORIGINS = [
  "http://localhost:1234",
  "http://127.0.0.1:5500"
];

const app = express();
app.set("x-powered-by", false);

app.use(express.json());
// app.use(cors()); Para no tener que hacer cabeceras manualmente. Pero por defecto usa "*", es decir, acepta todo

app.get("/", (req, res) => {
  res.json({ message: "Hola, mundo" });
});

// TODOS los recursos que sean movies, se identificarán con /movies
app.get("/movies", (req, res) => {
  const origin = req.header("origin");

  if (ACCEPTED_ORIGINS.includes(origin) || !origin){
    res.header('Access-Control-Allow-Origin', origin);
  }

  const { genre } = req.query;
  
  if (genre){
    const filteredMovies = movies.filter(
      movie => movie.genre.some(m => m.toLowerCase() === genre.toLowerCase()));

    return res.json(filteredMovies);
  }
  res.json(movies);
});

app.get("/movies/:id", (req, res) => {
  const { id } = req.params;

  const movie = movies.find(movie => movie.id === id);

  if (movie) return res.json(movie);

  res.status(404).json({ message: "Resource not found" });
});

app.post("/movies", (req, res) => {
  req.body.rate = !req.body.rate ? null : req.body.rate;
  const result = validateMovie(req.body);

  if (result.error){
    return res.status(400).json({error: JSON.parse(result.error.message)})
  }
  
  const newMovie = {
    id: crypto.randomUUID(),
    ...result.data
  }
  
  // Esto no es REST porque se guarda el estado de la aplicación en memoria (tiempo de ejecución)
  movies.push(newMovie);

  res.status(201).json(newMovie);
});

app.patch("/movies/:id", (req, res) => {
  const { id } = req.params;

  const movieIndex = movies.findIndex(movie => movie.id === id);

  if (movieIndex < 0){
    return res.status(404).json({message: "Movie not found."});
  }

  const result = validatePartialMovie(req.body);

  if (!result.success){
    return res.status(404).json({error: JSON.parse(result.error.message)})
  }

  const updateMovie = {
    ...movies[movieIndex],
    ...result.data
  }

  movies[movieIndex] = updateMovie;

  return res.json(updateMovie);
});

app.delete("/movies/:id", (req, res) => {
  const origin = req.header("origin");

  if (ACCEPTED_ORIGINS.includes(origin) || !origin){
    res.header('Access-Control-Allow-Origin', origin);
  }
  const { id } = req.params;

  const movieIndex = movies.findIndex(movie => movie.id === id);

  if (movieIndex === -1){
    return res.status(404).json({message: "Resource not found"});
  }

  movies.splice(movieIndex, 1);

  return res.json({message: "Movie deleted"});
})

app.options("/movies/:id", (req, res, next) =>{
  const origin = req.header("origin");

  if (ACCEPTED_ORIGINS.includes(origin) || !origin){
    res.header('Access-Control-Allow-Origin', origin);
    res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE");
  }

  res.status(204).send("204");
});

app.use((req, res) =>{
  res.status(404).send("<h1>404<br/>Page not found</h1>");
});

app.listen(PORT, () => {
  console.log("Server listening on http://localhost");
});
