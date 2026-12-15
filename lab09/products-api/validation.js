// Server-side validation.
// The browser's validation (Lab 8) helps the user. THIS validation protects the data:
// a request can come from anywhere (curl, a script, a modified page), not only from our form.

// Checks the body of a POST or PUT request.
// Returns { errors, value }:
//   errors – object with one message per invalid field ({} = valid)
//   value  – a NEW object that contains only the fields we accept.
//            Unknown fields in the body (e.g. "id" or "isAdmin") are ignored.
export function validateProduct(body) {
  const errors = {};

  // req.body is undefined when no JSON body was sent
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: { body: "The request body must be a JSON object." }, value: null };
  }

  const { title, category, price, rating } = body;

  if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 60) {
    errors.title = "title must be a text with 3 to 60 characters.";
  }
  if (typeof category !== "string" || category.trim().length < 2 || category.trim().length > 30) {
    errors.category = "category must be a text with 2 to 30 characters.";
  }
  // typeof NaN and typeof Infinity are also "number" → Number.isFinite
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    errors.price = "price must be a number greater than 0.";
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "rating must be a whole number from 1 to 5.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, value: null };
  }

  return {
    errors,
    value: { title: title.trim(), category: category.trim().toLowerCase(), price, rating },
  };
}
