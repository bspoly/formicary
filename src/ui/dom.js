// A tiny element builder. Text always goes in as text nodes, so nothing is ever parsed as HTML.
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const k in props) {
    const v = props[k];
    if (k === 'class') node.className = v;
    else if (k === 'on') for (const ev in v) node.addEventListener(ev, v[ev]);
    else if (k === 'style') Object.assign(node.style, v);
    else if (v !== undefined && v !== null && v !== false) {
      if (k in node && k !== 'list') node[k] = v;
      else node.setAttribute(k, v);
    }
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

export const byId = (id) => document.getElementById(id);

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function fmt(v) {
  if (v >= 10000) return `${(v / 1000).toFixed(1)}k`;
  return String(Math.round(v));
}
