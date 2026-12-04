import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import products from './products.json';
import { selectProducts } from './catalog';
import './style.css';

const initial = { query: '', category: 'Toate', maxPrice: '', available: false, order: '' };
const money = amount => amount + ' MDL';

function Filters({ filters, setFilters }) {
  const change = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  return <section className="filters" aria-label="Filtre catalog">
    <label>Caută după nume<input type="search" value={filters.query} onChange={e => change('query', e.target.value)} /></label>
    <label>Categorie<select value={filters.category} onChange={e => change('category', e.target.value)}>
      {['Toate', 'Hârtie', 'Scris', 'Accesorii'].map(c => <option key={c}>{c}</option>)}
    </select></label>
    <label>Preț maxim (MDL)<input type="number" min="0" value={filters.maxPrice} onChange={e => change('maxPrice', e.target.value)} /></label>
    <label>Ordine<select value={filters.order} onChange={e => change('order', e.target.value)}>
      <option value="">Ordinea colecției</option><option value="asc">Preț crescător</option><option value="desc">Preț descrescător</option>
    </select></label>
    <label className="check"><input type="checkbox" checked={filters.available} onChange={e => change('available', e.target.checked)} /> Doar în stoc</label>
    <button onClick={() => setFilters({ ...initial, query: filters.query })}>Resetează filtrele</button>
  </section>;
}

function App() {
  const [filters, setFilters] = useState(initial);
  const [detail, setDetail] = useState(null);
  const [page, setPage] = useState('catalog');
  const [cart, setCart] = useState([]);
  const visible = selectProducts(products, filters);
  const qtyOf = id => cart.find(line => line.id === id)?.qty ?? 0;
  const canAdd = product => qtyOf(product.id) < product.stock;
  const totalItems = cart.reduce((sum, line) => sum + line.qty, 0);
  const lines = cart.map(line => {
    const p = products.find(x => x.id === line.id);
    return { ...line, name: p.name, price: p.price, subtotal: p.price * line.qty };
  });
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);
  function addToCart(product) {
    if (!canAdd(product)) return;
    setCart(current => current.some(line => line.id === product.id)
      ? current.map(line => line.id === product.id ? { ...line, qty: line.qty + 1 } : line)
      : [...current, { id: product.id, qty: 1 }]);
  }
  return <><header><strong>Fila Studio</strong><nav>
    <button onClick={() => { setPage('catalog'); setDetail(null); }}>Catalog</button>
    <button onClick={() => setPage('cart')}>Coș ({totalItems})</button>
  </nav></header><main>
  {page === 'cart' ? <><h1>Coșul meu</h1>
    {lines.length === 0 ? <p>Coșul este gol.</p> : <>
      <table className="cart"><thead><tr><th>Produs</th><th>Cantitate</th><th>Preț unitar</th><th>Subtotal</th></tr></thead>
        <tbody>{lines.map(l => <tr key={l.id}><td>{l.name}</td><td>{l.qty}</td><td>{money(l.price)}</td><td>{money(l.subtotal)}</td></tr>)}</tbody></table>
      <p><strong>Total: {money(total)}</strong></p></>}</> :
    detail ? <><button onClick={() => setDetail(null)}>← Înapoi la catalog</button>
      <h1>{detail.name}</h1><article><div className="art">{detail.icon}</div>
      <p>Cod produs: {products[0].id}</p><p>{detail.category} · Stoc: {detail.stock} buc.</p>
      <strong>{money(detail.price + 5)}</strong>
      <button disabled={!canAdd(detail)} onClick={() => addToCart(detail)}>Adaugă în coș</button>
      {!canAdd(detail) && <p>{detail.stock ? 'Ai atins stocul maxim disponibil.' : 'Stoc epuizat.'}</p>}</article></> :
    <><h1>Papetărie</h1><Filters filters={filters} setFilters={setFilters}/>
      <p aria-live="polite">{products.length} produse găsite</p>
      {!visible.length && <p>Niciun produs pentru selecția curentă.</p>}
      <section className="grid">{visible.map(p => <article key={p.id}>
        <div className="art" aria-hidden="true">{p.icon}</div><small>{p.category} · {p.id}</small>
        <h2>{p.name}</h2><p>{p.stock ? p.stock + ' buc. în stoc' : 'Stoc epuizat'}</p>
        <strong>{money(p.price)}</strong><div className="actions"><button onClick={() => setDetail(p)}>Detalii</button>
        <button disabled={!canAdd(p)} onClick={() => addToCart(p)}>Adaugă în coș</button></div>
        {p.stock > 0 && !canAdd(p) && <small>Ai atins stocul maxim.</small>}
      </article>)}</section></>}
  </main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
