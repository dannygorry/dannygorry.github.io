/** Keeps track of whether an element can be seen. */
export function onScreen(element: Element): () => boolean {
  let seen = true;
  new IntersectionObserver((entries) => {
    seen = entries[entries.length - 1].isIntersecting;
  }).observe(element);
  return () => seen;
}
