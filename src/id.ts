export function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

let updateId = 0;

/**
 * A new value for every store update, to make a component re-render.
 * Not the time: two updates in the same millisecond would get the same value,
 * and React and Preact skip a state change that changes nothing.
 */
export function nextUpdateId() {
  return ++updateId;
}
