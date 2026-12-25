// The matching dooicons stroke symbols are in index.html.
export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#doo-${name}"/></svg>`
}
