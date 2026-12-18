/** A response body that is not JSON or not the shape the API declares. */
export class ShapeError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'ShapeError';
  }
}

declare const invariant: unique symbol;

/**
 * Checks a decoded JSON value and returns it typed. Messages name the path
 * and the expected type, never the value, since responses can carry secrets.
 * Invariant in T, so a parser stricter than its field, such as `string` for
 * `string | null`, fails to type-check instead of rejecting valid responses.
 */
export type Parser<T> = ((value: unknown, path: string) => T) & {
  readonly [invariant]?: (value: T) => T;
};

// Required, so a parser for an optional field cannot be left out.
type Fields<T> = { [K in keyof Required<T>]: Parser<T[K]> };

const fail = (path: string, expected: string): never => {
  throw new ShapeError(path ? `${path} is ${expected}` : expected);
};

const check =
  <T>(expected: string, test: (value: unknown) => value is T): Parser<T> =>
  (value, path) => {
    if (value === undefined) {
      return fail(path, 'missing');
    }
    return test(value) ? value : fail(path, `not ${expected}`);
  };

export const string = check(
  'a string',
  (value): value is string => typeof value === 'string'
);

export const number = check(
  'a number',
  (value): value is number => typeof value === 'number'
);

export const boolean = check(
  'a boolean',
  (value): value is boolean => typeof value === 'boolean'
);

/** Absent or null, as the generated types spell `field?: T | null`. */
export const maybe =
  <T>(parser: Parser<T>): Parser<T | null | undefined> =>
  (value, path) =>
    value === undefined || value === null ? value : parser(value, path);

const array = check('a list', (value): value is unknown[] =>
  Array.isArray(value)
);

export const list =
  <T>(item: Parser<T>): Parser<T[]> =>
  (value, path) =>
    array(value, path).map((entry, index) =>
      item(entry, `${path}[${String(index)}]`)
    );

const record = check(
  'an object',
  (value): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value)
);

/** Keys outside `fields` are ignored, so services can add fields freely. */
export const object =
  <T extends object>(fields: Fields<T>): Parser<T> =>
  (value, path) => {
    const data = record(value, path);
    const result = {} as T;
    for (const key in fields) {
      result[key] = fields[key](data[key], path ? `${path}.${key}` : key);
    }
    return result;
  };

export const ignored: Parser<void> = () => undefined;

/** An empty body decodes to null. */
export const json = (text: string): unknown => {
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return fail('', 'not JSON');
  }
};
