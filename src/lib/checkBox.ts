/**
 * What is in a check box, and whether that text is still an example.
 * The page starts empty. An example notice stays only while the box
 * still holds that exact sample. Clear, or any edit, drops the notice.
 */

export type CheckBox<R> = {
  text: string;
  result: R | null;
};

export function arriveEmpty<R>(): CheckBox<R> {
  return { text: "", result: null };
}

export function isShownExample(text: string, examples: readonly string[]): boolean {
  return text.length > 0 && examples.includes(text);
}

export function showExample<R>(example: string, result: R): CheckBox<R> {
  return { text: example, result };
}

export function editBox<R>(
  previous: CheckBox<R>,
  next: string,
  examples: readonly string[],
): CheckBox<R> {
  const leftExample = isShownExample(previous.text, examples) && !isShownExample(next, examples);
  if (leftExample) return { text: next, result: null };
  return { text: next, result: previous.result };
}

export function clearBox<R>(): CheckBox<R> {
  return arriveEmpty<R>();
}
