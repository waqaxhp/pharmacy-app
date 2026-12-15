import { useState, useEffect } from 'react'

function App() {
  const [tab, setTab] = useState('dashboard')
  const [medicines, setMedicines] = useState(() => {
    return JSON.parse(localStorage.getItem('medicines')) || [
      { id: 1, name: 'Panadol', company: 'GSK', price: 50, stock: 100, expiry: '2026-12-31', category: 'Painkiller' },
      { id: 2, name: 'Augmentin 625mg', company: 'GSK', price: 850, stock: 20, expiry: '2026-06-15', category: 'Antibiotic' },
      { id: 3, name: 'Risek 20mg', company: 'Getz', price: 180, stock: 5, expiry: '2025-08-01', category: 'Stomach' },
    ]
  })
  const [sales, setSales] = useState(() => JSON.parse(localStorage.getItem('sales')) || [])
  const [form, setForm] = useState({ name: '', company: '', price: '', stock: '', expiry: '', category: '' })
  const [billItems, setBillItems] = useState([])
  const [customer, setCustomer] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => { localStorage.setItem('medicines', JSON.stringify(medicines)) }, [medicines])
  useEffect(() => { localStorage.setItem('sales', JSON.stringify(sales)) }, [sales])

  const addMedicine = () => {
    if (!form.name || !form.price) return alert('Name aur Price zaroori hai')
    setMedicines([...medicines, { ...form, id: Date.now(), price: Number(form.price), stock: Number(form.stock) }])
    setForm({ name: '', company: '', price: '', stock: '', expiry: '', category: '' })
  }

  const addToBill = (med) => {
    const found = billItems.find(i => i.id === med.id)
    if (found) {
      setBillItems(billItems.map(i => i.id === med.id ? { ...i, qty: i.qty + 1 } : i))
    } else {
      setBillItems([...billItems, { ...med, qty: 1 }])
    }
  }

  const total = billItems.reduce((s, i) => s + i.price * i.qty, 0)

  const checkout = () => {
    if (billItems.length === 0) return alert('Bill khali hai')
    const newSale = { id: Date.now(), customer: customer || 'Walk-in Customer', items: billItems, total, date: new Date().toLocaleString() }
    setSales([newSale, ...sales])
    // Stock kam karo
    setMedicines(medicines.map(m => {
      const sold = billItems.find(i => i.id === m.id)
      return sold ? { ...m, stock: m.stock - sold.qty } : m
    }))
    setBillItems([]); setCustomer('')
    alert('Bill Save Ho Gaya! Total: Rs ' + total)
  }

  const todaySale = sales.filter(s => s.date.includes(new Date().toLocaleDateString())).reduce((a, b) => a + b.total, 0)
  const lowStock = medicines.filter(m => m.stock < 10)
  const expired = medicines.filter(m => new Date(m.expiry) < new Date())

  const filtered = medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div style={{ fontFamily: 'sans-serif', background: '#f1f5f9', minHeight: '100vh' }}>
      <div style={{ background: '#0f766e', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between' }}>
        <h2>💊 Malik Pharmacy Management</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          {['dashboard', 'medicines', 'billing', 'sales'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ background: tab === t ? 'white' : '#14b8a6', color: tab === t ? 'black' : 'white', border: 'none', padding: '8px 15px', borderRadius: 8, cursor: 'pointer', textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: 20, maxWidth: 1100, margin: 'auto' }}>
        {tab === 'dashboard' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 15 }}>
              <div style={card}>💰 Aaj ki Sale<br /><b>Rs {todaySale}</b></div>
              <div style={card}>💊 Total Medicines<br /><b>{medicines.length}</b></div>
              <div style={{ ...card, background: '#fef3c7' }}>⚠️ Low Stock<br /><b>{lowStock.length} Items</b></div>
              <div style={{ ...card, background: '#fecaca' }}>❌ Expired<br /><b>{expired.length} Items</b></div>
            </div>
            <h3 style={{ marginTop: 20 }}>⚠️ Low Stock Alert</h3>
            {lowStock.map(m => <p key={m.id}>• {m.name} — Sirf {m.stock} reh gaya hai</p>)}
            <h3>❌ Expired Medicines</h3>
            {expired.map(m => <p key={m.id}>• {m.name} — Expiry: {m.expiry}</p>)}
          </div>
        )}

        {tab === 'medicines' && (
          <div>
            <h3>Add New Medicine</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, background: 'white', padding: 15, borderRadius: 10 }}>
              <input placeholder="Medicine Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={input} />
              <input placeholder="Company" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} style={input} />
              <input placeholder="Price" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={input} />
              <input placeholder="Stock" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} style={input} />
              <input placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={input} />
              <input type="date" value={form.expiry} onChange={e => setForm({ ...form, expiry: e.target.value })} style={input} />
              <button onClick={addMedicine} style={btn}>+ Add Medicine</button>
            </div>

            <input placeholder="🔍 Search Medicine..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...input, marginTop: 15, width: '100%' }} />
            <table style={table}>
              <thead><tr><th>Name</th><th>Company</th><th>Price</th><th>Stock</th><th>Expiry</th><th>Action</th></tr></thead>
              <tbody>
                {filtered.map(m => (
                  <tr key={m.id}>
                    <td>{m.name}</td><td>{m.company}</td><td>Rs {m.price}</td>
                    <td style={{ color: m.stock < 10 ? 'red' : 'green', fontWeight: 'bold' }}>{m.stock}</td>
                    <td>{m.expiry}</td>
                    <td><button onClick={() => setMedicines(medicines.filter(x => x.id !== m.id))} style={{ background: 'red', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5 }}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'billing' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
            <div style={{ background: 'white', padding: 15, borderRadius: 10 }}>
              <h3>Select Medicine</h3>
              <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...input, width: '100%' }} />
              {filtered.map(m => (
                <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                  <span>{m.name} - Rs {m.price} (Stock: {m.stock})</span>
                  <button onClick={() => addToBill(m)} style={btn}>Add +</button>
                </div>
              ))}
            </div>
            <div style={{ background: 'white', padding: 15, borderRadius: 10 }}>
              <h3>🧾 Bill</h3>
              <input placeholder="Customer Name" value={customer} onChange={e => setCustomer(e.target.value)} style={{ ...input, width: '100%' }} />
              {billItems.map(i => <p key={i.id}>{i.name} x {i.qty} = Rs {i.price * i.qty}</p>)}
              <h2>Total: Rs {total}</h2>
              <button onClick={checkout} style={{ ...btn, width: '100%', padding: 12 }}>Checkout / Print Bill</button>
              <button onClick={() => window.print()} style={{ ...btn, width: '100%', padding: 12, background: '#334155', marginTop: 10 }}>🖨️ Print</button>
            </div>
          </div>
        )}

        {tab === 'sales' && (
          <div>
            <h3>Sales History</h3>
            {sales.map(s => (
              <div key={s.id} style={{ background: 'white', padding: 15, borderRadius: 10, marginBottom: 10 }}>
                <b>{s.customer}</b> — Rs {s.total} — {s.date}<br />
                {s.items.map(i => <span key={i.id}>{i.name} x {i.qty}, </span>)}
              </div>
            ))}
            {sales.length === 0 && <p>Abhi koi sale nahi hui</p>}
          </div>
        )}
      </div>
    </div>
  )
}

const card = { background: 'white', padding: 20, borderRadius: 12, fontSize: 18 }
const input = { padding: 10, borderRadius: 8, border: '1px solid #ccc', flex: 1 }
const btn = { background: '#0f766e', color: 'white', border: 'none', padding: '10px 15px', borderRadius: 8, cursor: 'pointer' }
const table = { width: '100%', background: 'white', marginTop: 15, borderRadius: 10, borderCollapse: 'collapse' }

export default App