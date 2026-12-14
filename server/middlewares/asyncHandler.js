// чтобы не писать try/catch в каждом контроллере
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
