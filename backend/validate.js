// Task title ki validation (isi par unit tests chalte hain)
function validateTitle(title) {
  if (typeof title !== 'string') return { ok: false, error: 'Title text hona chahiye' };
  const value = title.trim();
  if (!value) return { ok: false, error: 'Title khali nahi ho sakta' };
  if (value.length > 100) return { ok: false, error: 'Title 100 characters se chota hona chahiye' };
  return { ok: true, value };
}
module.exports = { validateTitle };
