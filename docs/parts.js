document.addEventListener('change', ({ target }) => {
  const key = target.closest('.pick')?.dataset.set;
  if (key) document.documentElement.setAttribute(`data-lcars-${key}`, target.value);
});
