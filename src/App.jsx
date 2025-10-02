/*
MedStore - Single-file React app (TailwindCSS)
Features implemented:
- Product catalog (3 products: Ivermectin, Fenbendazole, Mebendazole)
- Quantity selector per product and cart functionality
- Lightweight registration with fields: First name, Last name, Address, City, Country, Postcode, Email, Phone
- Email verification step: numeric code displayed as an image (canvas-generated captcha-style)
- Registration confirmation stored in localStorage
- Checkout form with shipping details and payment buttons (PayPal & Paysera placeholders)
- Responsive, AliExpress-like product grid and product cards
*/

import React, { useEffect, useState, useRef } from "react";

const PRODUCTS = [
  {
    id: "ivermectin",
    title: "Ivermectin",
    price: 12.5,
    img: "https://images.unsplash.com/photo-1580281657521-3d1ac8a8f6d1?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=9d8f316f6b6e2a2a0f7d0a4f7c9b4f2a",
    desc: "Antiparasitic medication."
  },
  {
    id: "fenbendazole",
    title: "Fenbendazole",
    price: 9.75,
    img: "https://images.unsplash.com/photo-1588776814546-1f6b78a01b4d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=3a7d2b9f0ad0b4e1234e2a9d0f5b6a1e",
    desc: "Broad-spectrum anthelmintic."
  },
  {
    id: "mebendazole",
    title: "Mebendazole",
    price: 6.25,
    img: "https://images.unsplash.com/photo-1580281657528-6c8c7a1a9d2f?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=ab12cd34ef56a7890b1c2d3e4f5a6b7c",
    desc: "Anthelmintic for treatment of worm infections."
  }
];

function currency(n){
  return `€${n.toFixed(2)}`;
}

export default function App(){
  const [view, setView] = useState("catalog"); // catalog, product, cart, register, account, checkout
  const [selected, setSelected] = useState(PRODUCTS[0]);
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("medstore_cart") || "[]"));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("medstore_user") || "null"));

  useEffect(()=>{
    localStorage.setItem("medstore_cart", JSON.stringify(cart));
  },[cart]);
  useEffect(()=>{
    localStorage.setItem("medstore_user", JSON.stringify(user));
  },[user]);

  function addToCart(product, qty){
    setCart(prev=>{
      const copy = [...prev];
      const idx = copy.findIndex(i=>i.id===product.id);
      if(idx>=0) copy[idx].qty += qty;
      else copy.push({ id: product.id, title: product.title, price: product.price, qty });
      return copy;
    });
    setView("cart");
  }

  function updateQty(id, qty){
    setCart(prev=>prev.map(it=> it.id===id ? {...it, qty} : it));
  }
  function removeItem(id){
    setCart(prev=>prev.filter(i=>i.id!==id));
  }

  function subtotal(){
    return cart.reduce((s,i)=>s + i.qty * i.price, 0);
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-2xl font-bold cursor-pointer" onClick={()=>{setView('catalog')}}>MedStore</div>
            <nav className="hidden md:flex gap-3 text-sm">
              <button className="px-3 py-1 rounded hover:bg-gray-100" onClick={()=>setView('catalog')}>Catalog</button>
              <button className="px-3 py-1 rounded hover:bg-gray-100" onClick={()=>setView('register')}>{user? 'Account': 'Register'}</button>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm">{user? `Hello, ${user.firstName}` : 'Guest'}</div>
            <button className="relative" onClick={()=>setView('cart')}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 6h13" /></svg>
              {cart.length>0 && <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{cart.length}</span>}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {view==='catalog' && (
          <section>
            <div className="flex justify-between items-end">
              <h1 className="text-3xl font-semibold">Catalog</h1>
              <div className="text-sm text-gray-600">3 items found</div>
            </div>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PRODUCTS.map(p=> (
                <div key={p.id} className="bg-white rounded shadow p-4 flex flex-col">
                  <img src={p.img} alt={p.title} className="w-full h-44 object-cover rounded" />
                  <h2 className="mt-3 font-semibold">{p.title}</h2>
                  <p className="text-sm text-gray-500 mt-1">{p.desc}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-lg font-bold">{currency(p.price)}</div>
                    <div className="flex gap-2">
                      <button className="px-3 py-1 border rounded" onClick={()=>{ setSelected(p); setView('product');}}>View</button>
                      <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={()=>addToCart(p,1)}>Add</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {view==='product' && selected && (
          <section className="bg-white rounded shadow p-6">
            <div className="flex flex-col lg:flex-row gap-6">
              <img src={selected.img} alt={selected.title} className="w-full lg:w-1/3 h-80 object-cover rounded" />
              <div className="flex-1">
                <h2 className="text-2xl font-bold">{selected.title}</h2>
                <p className="text-gray-600 mt-2">{selected.desc}</p>
                <div className="mt-4 text-2xl font-semibold">{currency(selected.price)}</div>
                <QuantityAdd onAdd={(qty)=>addToCart(selected, qty)} />
                <div className="mt-6">
                  <button className="px-4 py-2 bg-yellow-500 rounded" onClick={()=>setView('catalog')}>Back to catalog</button>
                </div>
              </div>
            </div>
          </section>
        )}

        {view==='cart' && (
          <section className="bg-white rounded shadow p-6">
            <h2 className="text-xl font-semibold">Your cart</h2>
            {cart.length===0 ? (
              <div className="mt-4">Cart is empty. <button className="text-blue-600" onClick={()=>setView('catalog')}>Shop now</button></div>
            ) : (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  {cart.map(item=> (
                    <div key={item.id} className="flex items-center gap-4 p-3 border-b">
                      <div className="flex-1">
                        <div className="font-semibold">{item.title}</div>
                        <div className="text-sm text-gray-500">{currency(item.price)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="number" min={1} value={item.qty} onChange={(e)=>updateQty(item.id, Math.max(1, parseInt(e.target.value||"1")))} className="w-20 p-2 border rounded" />
                        <button className="text-red-600" onClick={()=>removeItem(item.id)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 border rounded">
                  <div className="font-semibold">Order summary</div>
                  <div className="mt-2 flex justify-between"><span>Subtotal</span><span>{currency(subtotal())}</span></div>
                  <div className="mt-4">
                    <button className="w-full px-4 py-2 bg-green-600 text-white rounded" onClick={()=> setView('checkout')}>Proceed to checkout</button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {view==='register' && (
          <RegisterForm onRegistered={(u)=>{ setUser(u); setView('catalog')}}/>
        )}

        {view==='checkout' && (
          <CheckoutForm cart={cart} subtotal={subtotal()} user={user} onPaid={()=>{ setCart([]); setView('catalog'); alert('Order placed (demo).')}} />
        )}

      </main>

      <footer className="bg-white border-t mt-8">
        <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-gray-600">© MedStore demo - For demo purposes only. Replace payment keys and implement legal checks before production.</div>
      </footer>
    </div>
  );
}

function QuantityAdd({ onAdd }){
  const [qty, setQty] = useState(1);
  return (
    <div className="mt-4 flex items-center gap-3">
      <div className="flex items-center border rounded">
        <button className="px-3" onClick={()=>setQty(q=> Math.max(1,q-1))}>-</button>
        <input className="w-16 text-center" value={qty} onChange={(e)=>setQty(Math.max(1, parseInt(e.target.value||"1")))} />
        <button className="px-3" onClick={()=>setQty(q=>q+1)}>+</button>
      </div>
      <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={()=>onAdd(qty)}>Add to cart</button>
    </div>
  );
}

function RegisterForm({ onRegistered }){
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ firstName:'', lastName:'', address:'', city:'', country:'', postcode:'', email:'', phone:'' });
  const [code, setCode] = useState("");
  const [generated, setGenerated] = useState("");
  const canvasRef = useRef(null);

  useEffect(()=>{
    if(generated && canvasRef.current){
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      canvas.width = 200; canvas.height = 70;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.font = '30px Arial';
      // draw noisy background
      for(let i=0;i<20;i++){
        ctx.fillStyle = `rgba(${Math.floor(Math.random()*200)},${Math.floor(Math.random()*200)},${Math.floor(Math.random()*200)},0.15)`;
        ctx.fillRect(Math.random()*canvas.width, Math.random()*canvas.height, 10, 10);
      }
      ctx.fillStyle = '#111827';
      // rotate a bit
      ctx.save();
      ctx.translate(20,40);
      ctx.rotate(-0.06);
      ctx.fillText(generated, 0, 0);
      ctx.restore();
    }
  },[generated]);

  function startRegistration(){
    if(!form.email) return alert('Provide email');
    // generate code
    const c = String(Math.floor(100000 + Math.random()*900000));
    setGenerated(c);
    setStep(2);
    // In production: send code to email. Here: we render as image for the user to type.
    alert('In production you would receive a code by email. For demo the code is rendered as an image on screen.');
  }
  function verify(){
    if(code===generated){
      // store user
      localStorage.setItem('medstore_user_temp', JSON.stringify(form));
      const finalUser = { ...form, verified: true };
      onRegistered(finalUser);
    } else alert('Wrong code');
  }

  return (
    <div className="bg-white rounded shadow p-6 max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold">Register</h2>
      {step===1 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input placeholder="First name" value={form.firstName} onChange={e=>setForm({...form, firstName:e.target.value})} className="p-2 border rounded" />
          <input placeholder="Last name" value={form.lastName} onChange={e=>setForm({...form, lastName:e.target.value})} className="p-2 border rounded" />
          <input placeholder="Address" value={form.address} onChange={e=>setForm({...form, address:e.target.value})} className="p-2 border rounded col-span-2" />
          <input placeholder="City" value={form.city} onChange={e=>setForm({...form, city:e.target.value})} className="p-2 border rounded" />
          <input placeholder="Country" value={form.country} onChange={e=>setForm({...form, country:e.target.value})} className="p-2 border rounded" />
          <input placeholder="Postcode" value={form.postcode} onChange={e=>setForm({...form, postcode:e.target.value})} className="p-2 border rounded" />
          <input placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} className="p-2 border rounded col-span-2" />
          <input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} className="p-2 border rounded" />
          <div className="col-span-2 flex gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={startRegistration}>Send verification code</button>
            <button className="px-4 py-2 border rounded" onClick={()=>{setForm({ firstName:'', lastName:'', address:'', city:'', country:'', postcode:'', email:'', phone:'' })}}>Clear</button>
          </div>
        </div>
      )}

      {step===2 && (
        <div className="mt-4">
          <div>Enter code shown on the image below (in production it would be sent to the provided email):</div>
          <canvas ref={canvasRef} className="mt-3 border rounded" />
          <div className="mt-3 flex gap-2">
            <input placeholder="Code" value={code} onChange={e=>setCode(e.target.value)} className="p-2 border rounded" />
            <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={verify}>Verify & complete</button>
            <button className="px-4 py-2 border rounded" onClick={()=>{ setGenerated(String(Math.floor(100000 + Math.random()*900000))); }}>Refresh code</button>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckoutForm({ cart, subtotal, user, onPaid }){
  const [shipping, setShipping] = useState(user || { firstName:'', lastName:'', address:'', city:'', country:'', postcode:'', email:'', phone:'' });
  const [agree, setAgree] = useState(false);

  function payWithPayPal(){
    // In production: call server to create order and use PayPal SDK to capture
    alert('PayPal payment simulation. Replace CLIENT_ID and implement server-side order creation for real payments.');
    onPaid();
  }
  function payWithPaysera(){
    // Redirect to your Paysera integration or server endpoint
    alert('Paysera payment simulation: implement server-side integration and redirect user to Paysera checkout.');
    onPaid();
  }

  return (
    <div className="bg-white rounded shadow p-6 max-w-3xl mx-auto">
      <h2 className="text-xl font-semibold">Checkout</h2>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input placeholder="First name" value={shipping.firstName} onChange={e=>setShipping({...shipping, firstName:e.target.value})} className="p-2 border rounded" />
        <input placeholder="Last name" value={shipping.lastName} onChange={e=>setShipping({...shipping, lastName:e.target.value})} className="p-2 border rounded" />
        <input placeholder="Address" value={shipping.address} onChange={e=>setShipping({...shipping, address:e.target.value})} className="p-2 border rounded col-span-2" />
        <input placeholder="City" value={shipping.city} onChange={e=>setShipping({...shipping, city:e.target.value})} className="p-2 border rounded" />
        <input placeholder="Country" value={shipping.country} onChange={e=>setShipping({...shipping, country:e.target.value})} className="p-2 border rounded" />
        <input placeholder="Postcode" value={shipping.postcode} onChange={e=>setShipping({...shipping, postcode:e.target.value})} className="p-2 border rounded" />
        <input placeholder="Email" value={shipping.email} onChange={e=>setShipping({...shipping, email:e.target.value})} className="p-2 border rounded col-span-2" />
        <input placeholder="Phone" value={shipping.phone} onChange={e=>setShipping({...shipping, phone:e.target.value})} className="p-2 border rounded" />
      </div>

      <div className="mt-4">
        <div className="font-semibold">Order</div>
        <ul className="mt-2">
          {cart.map(it=> (
            <li key={it.id} className="flex justify-between py-1 border-b">{it.title} x {it.qty}<span>{currency(it.price * it.qty)}</span></li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between font-semibold">Total <span>{currency(subtotal)}</span></div>
      </div>

      <div className="mt-4">
        <label className="flex items-center gap-2"><input type="checkbox" checked={agree} onChange={e=>setAgree(e.target.checked)} /> I confirm I am allowed to order these products and accept terms.</label>
      </div>

      <div className="mt-4 flex gap-3">
        <button disabled={!agree} className="px-4 py-2 bg-yellow-500 text-white rounded" onClick={payWithPayPal}>Pay with PayPal</button>
        <button disabled={!agree} className="px-4 py-2 bg-blue-700 text-white rounded" onClick={payWithPaysera}>Pay with Paysera</button>
      </div>

      <div className="mt-6 text-xs text-gray-500">Payment buttons are simulated. For PayPal: include the PayPal JS SDK and implement server-side order creation/capture. For Paysera: follow Paysera API docs and implement server-side checkout redirection.</div>
    </div>
  );
}
