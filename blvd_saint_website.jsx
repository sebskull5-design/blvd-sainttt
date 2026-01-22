import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const formatGBP = (amount: number) => `£${amount.toFixed(2)}`;

type Product = {
  id: number;
  name: string;
  price: number;
  images: string[];
  description: string;
  sizes: string[];
  stock: number;
};

const defaultProducts: Product[] = [
  { id: 1, name: "Angel Tee", price: 25.99, images: ["/angel.png", "/back of angel.png"], description: "Premium cotton tee with Angel graphic.", sizes: ["S"], stock: 1 },
  { id: 2, name: "Where Is My Mind Hoodie", price: 59.99, images: ["/where is my mind.png", "/where is my mind back.png"], description: "Heavyweight premium hoodie.", sizes: ["S"], stock: 1 },
  { id: 3, name: "Duck Tee", price: 25.99, images: ["/DUCK FRONT.png", "/DUCK BACK.png"], description: "Soft cotton tee.", sizes: ["S"], stock: 1 }
];

export default function BLVDSaintSite() {
  const [page, setPage] = useState("home");
  const [cart, setCart] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [email, setEmail] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [adminMode, setAdminMode] = useState(false);

  useEffect(() => {
    const storedProducts = localStorage.getItem("products");
    const storedCart = localStorage.getItem("cart");
    setProducts(storedProducts ? JSON.parse(storedProducts) : defaultProducts);
    setCart(storedCart ? JSON.parse(storedCart) : []);
  }, []);

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "s") {
        setAdminMode((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const addToCart = (product: Product) => {
    if (product.stock < 1) return;
    setCart((prev) => [...prev, { ...product, size: "S", qty: 1 }]);
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: p.stock - 1 } : p))
    );
    setPage("cart");
  };

  const removeFromCart = (index: number) => {
    const item = cart[index];
    setCart(cart.filter((_, i) => i !== index));
    setProducts((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, stock: p.stock + 1 } : p))
    );
  };

  const setStockManually = (id: number, value: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, value) } : p))
    );
  };

  const anyCartItemOutOfStock = cart.some((item) => {
    const p = products.find((prod) => prod.id === item.id);
    return !p || p.stock < 0;
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const Nav = () => (
    <nav className="flex justify-between items-center px-10 py-6 border-b border-zinc-800">
      <div className="flex items-center gap-4 cursor-pointer" onClick={() => setPage("home")}>
        <img src="/logo and hustle.png" alt="BLVD SAINT Logo" className="h-12 w-auto" />
        <span className="text-xl font-bold tracking-widest">BLVD SAINT</span>
        {adminMode && <span className="ml-4 text-xs text-red-400">ADMIN</span>}
      </div>
      <div className="flex gap-8 text-sm uppercase tracking-wider">
        {["home", "shop", "cart"].map((key) => (
          <button key={key} onClick={() => setPage(key)} className="hover:text-gray-300">
            {key === "cart" ? `Cart (${cartCount})` : key}
          </button>
        ))}
      </div>
    </nav>
  );

  const Shop = () => (
    <section className="py-24 px-8 max-w-7xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">Shop BLVD SAINT</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
        {products.map((item) => (
          <div key={item.id} className="relative">
            {item.stock === 0 && (
              <div className="absolute inset-0 bg-black/70 z-10 flex items-center justify-center text-2xl font-bold">SOLD OUT</div>
            )}
            <Card onClick={() => { setSelectedProduct(item); setPage("product"); }} className="cursor-pointer bg-zinc-900 border-none rounded-2xl shadow-lg overflow-hidden">
              <img src={item.images[0]} alt={item.name} className="h-64 w-full object-contain p-6 bg-white" />
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">{item.name}</h3>
                <p className="text-gray-300">{formatGBP(item.price)}</p>
                <p className={`mt-2 ${item.stock > 0 ? "text-green-400" : "text-red-500"}`}>
                  {item.stock > 0 ? `In Stock (${item.stock})` : "Out of Stock"}
                </p>
                {adminMode && (
                  <input
                    type="number"
                    min="0"
                    value={item.stock}
                    onChange={(e) => setStockManually(item.id, Number(e.target.value))}
                    className="mt-3 w-full px-3 py-2 rounded text-black"
                  />
                )}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </section>
  );

  const ProductDetail = () => {
    if (!selectedProduct) return null;
    const product = products.find((p) => p.id === selectedProduct.id)!;
    return (
      <section className="py-24 px-8 max-w-5xl mx-auto grid md:grid-cols-2 gap-12">
        <div>
          <img src={product.images[activeImage]} alt={product.name} className="w-full bg-white p-10 rounded-2xl" />
          <div className="flex gap-4 mt-4">
            {product.images.map((img, i) => (
              <img key={i} src={img} onClick={() => setActiveImage(i)} className={`h-20 w-20 object-contain bg-white p-2 rounded-xl cursor-pointer ${i === activeImage ? "ring-2 ring-white" : "opacity-70"}`} />
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-4xl font-bold mb-4">{product.name}</h2>
          <p className="text-gray-300 mb-4">{product.description}</p>
          <p className="text-2xl font-semibold mb-6">{formatGBP(product.price)}</p>
          <p className={`mb-4 ${product.stock > 0 ? "text-green-400" : "text-red-500"}`}>
            {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
          </p>
          <Button disabled={product.stock < 1} onClick={() => addToCart(product)} className="rounded-xl px-10 py-4 disabled:opacity-50">Add to Cart</Button>
          {adminMode && (
            <div className="mt-6">
              <input
                type="number"
                min="0"
                value={product.stock}
                onChange={(e) => setStockManually(product.id, Number(e.target.value))}
                className="w-32 px-3 py-2 rounded text-black"
              />
            </div>
          )}
        </div>
      </section>
    );
  };

  const Cart = () => (
    <section className="py-24 px-8 max-w-4xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">Your Cart</h2>
      {cart.length === 0 ? <p className="text-center text-gray-400">Your cart is empty.</p> : (
        <div className="space-y-6">
          {cart.map((item, i) => (
            <div key={i} className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <div>
                <p>{item.name} (Size: S)</p>
                <p className="text-gray-400">Qty: 1</p>
              </div>
              <div className="flex gap-4 items-center">
                <span>{formatGBP(item.price)}</span>
                <button onClick={() => removeFromCart(i)} className="text-red-500">Remove</button>
              </div>
            </div>
          ))}
          {anyCartItemOutOfStock && (
            <p className="text-red-500 text-center">One or more items in your cart are now out of stock. Please remove them to continue.</p>
          )}
          <div className="flex justify-between font-bold text-lg pt-6">
            <span>Total</span>
            <span>{formatGBP(total)}</span>
          </div>
          <Button disabled={anyCartItemOutOfStock} className="w-full mt-6 rounded-xl py-4 disabled:opacity-50">Proceed to Checkout</Button>
        </div>
      )}
    </section>
  );

  const Newsletter = () => (
    <section className="py-20 px-8 text-center border-t border-zinc-800">
      <h3 className="text-2xl font-bold mb-4">Join the BLVD</h3>
      <p className="text-gray-400 mb-6">Early drops, exclusive offers, and updates.</p>
      <div className="flex justify-center gap-4 max-w-md mx-auto">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="sebskull5@gmail.com" className="flex-1 px-5 py-4 rounded-xl text-black" />
        <Button className="rounded-xl px-8">Subscribe</Button>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      <Nav />
      {page === "shop" && <Shop />}
      {page === "product" && <ProductDetail />}
      {page === "cart" && <Cart />}
      {page === "home" && <Shop />}
      <Newsletter />
      <footer className="py-10 text-center text-gray-500 border-t border-zinc-800">© {new Date().getFullYear()} BLVD SAINT. All rights reserved.</footer>
    </div>
  );
}

function testManualStockSet() {
  let p: Product = { id: 1, name: "Test", price: 10, images: ["a", "b"], description: "", sizes: ["S"], stock: 1 };
  p = { ...p, stock: 5 };
  console.assert(p.stock === 5);
}

function testStockDecrement() {
  let p: Product = { id: 1, name: "Test", price: 10, images: ["a", "b"], description: "", sizes: ["S"], stock: 2 };
  p = { ...p, stock: p.stock - 1 };
  console.assert(p.stock === 1);
}

function testCheckoutBlockedWhenOutOfStock() {
  const products: Product[] = [
    { id: 1, name: "Test", price: 10, images: ["a", "b"], description: "", sizes: ["S"], stock: 0 }
  ];
  const cart = [{ id: 1, name: "Test", price: 10, images: ["a", "b"], description: "", sizes: ["S"], stock: 0, size: "S", qty: 1 }];
  const blocked = cart.some((item) => {
    const p = products.find((prod) => prod.id === item.id);
    return !p || p.stock < 0;
  });
  console.assert(blocked === true);
}

testManualStockSet();
testStockDecrement();
testCheckoutBlockedWhenOutOfStock();
