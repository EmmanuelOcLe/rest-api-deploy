const z = require("zod"); // Biblioteca para hacer validaciones

const movieSchema = z.object({
  title: z.string({
    invalid_type_error: "Movie title must be a string",
    required_error: "Movie title is required"
  }),
  year: z.number().int().min(1900).max(2026),
  director: z.string(),
  duration: z.number().int().positive(),
  rate: z.number().min(0).max(10).nullable(),
  poster: z.string().url({message: "Poster must be a valid URL"}),
  genre: z.array(z.enum([
    "Action", "Aventure", "Comedy", "Crime", "Drama", "Fantasy", "Horror", "Thriller", "Sci-fi"]))
});

function validateMovie(object){
  return movieSchema.safeParse(object);
}

function validatePartialMovie(object) {
  // Hace opcionales las propiedades del schema amenos que estén en el objeto pasado y no sean opcionales en el schema

  // Basicamente:
  // Está en el schema? la valida como debe ser 
  // No está? no pasa nada
  return movieSchema.partial().safeParse(object);
}

module.exports = {
  validateMovie,
  validatePartialMovie
}
