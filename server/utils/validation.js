const ApiError = require("./ApiError");

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

class Validator {
  constructor() {
    this.errors = {};
    this.data = {};
  }

  string(field, label, value, { required = true, min = 1, max = 255 } = {}) {
    if (value === undefined || value === null) {
      if (required) this.errors[field] = `Поле «${label}» обязательно`;
      else this.data[field] = null;
      return this;
    }

    if (typeof value !== "string") {
      this.errors[field] = `Поле «${label}» должно быть строкой`;
      return this;
    }

    const normalized = value.trim();
    if (required && normalized.length < min) {
      this.errors[field] = `Поле «${label}» должно содержать минимум ${min} символ(а)`;
    } else if (normalized.length > max) {
      this.errors[field] = `Поле «${label}» не должно превышать ${max} символов`;
    } else {
      this.data[field] = normalized;
    }
    return this;
  }

  integer(field, label, value, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
    const parsed = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
    if (!Number.isInteger(parsed)) {
      this.errors[field] = `Поле «${label}» должно быть целым числом`;
    } else if (parsed < min || parsed > max) {
      this.errors[field] = `Поле «${label}» должно быть в диапазоне от ${min} до ${max}`;
    } else {
      this.data[field] = parsed;
    }
    return this;
  }

  date(field, label, value) {
    if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
      this.errors[field] = `Поле «${label}» должно быть датой в формате ГГГГ-ММ-ДД`;
      return this;
    }

    const parsed = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
      this.errors[field] = `Поле «${label}» содержит некорректную дату`;
      return this;
    }

    this.data[field] = value;
    return this;
  }

  done() {
    if (Object.keys(this.errors).length > 0) {
      throw new ApiError(400, "Проверьте заполнение полей", this.errors);
    }
    return this.data;
  }
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

module.exports = { Validator, todayIso };
