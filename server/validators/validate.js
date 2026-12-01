const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const result = schema.parse(req[source]);
    req[source] = result; // Replace with sanitized/parsed data
    next();
  } catch (error) {
    if (error.errors) {
      console.log('VALIDATION ERROR on', req.method, req.originalUrl, 'body:', req.body, 'errors:', error.errors);
      const messages = error.errors.map(e => e.message).join(', ');
      return res.status(400).json({ success: false, message: messages, errors: error.errors });
    }
    return res.status(400).json({ success: false, message: 'Validation failed' });
  }
};

module.exports = validate;
