export function tabClass(active, key) {
  const base = 'px-5 py-2.5 text-sm font-medium rounded-full transition-colors'
  return `${base} ${active === key ? 'bg-olive text-white' : 'text-dark/70 hover:text-dark hover:bg-muted'}`
}
