export function tabClass(active, key) {
  const base = 'px-5 py-2.5 text-sm font-medium rounded-full transition-colors'
  return `${base} ${active === key ? 'bg-olive text-white' : 'text-dark/70 hover:text-dark hover:bg-muted'}`
}

export function radioClass(val, cur) {
  const base = 'px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer'
  return `${base} ${val === cur ? 'bg-olive text-white' : 'bg-muted text-dark hover:bg-muted-hover'}`
}
