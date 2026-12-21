// Strona przewija się natywnie: kółko, touchpad i palec działają tak, jak w systemie i przeglądarce,
// bez dodatkowego poślizgu. Płynnie jadą tylko kliknięcia w menu i linki #sekcja
// (scroll-behavior w globals.css).

/** Przewiń do elementu albo pozycji: płynnie albo od razu (immediate). */
export function scrollToTarget(target: HTMLElement | number, opts: { immediate?: boolean } = {}) {
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY
  // "auto" bierze scroll-behavior z CSS, więc przy ograniczonym ruchu przeskakuje od razu
  window.scrollTo({ top, behavior: opts.immediate ? 'instant' : 'auto' })
}
