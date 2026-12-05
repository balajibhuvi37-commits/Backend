
import React, { useState } from "react";

const Product = () => {

  const [products, setProducts] = useState([
    { id: 1, name: "Laptop", price: 50000 },
    { id: 2, name: "Mouse", price: 500 },
    { id: 3, name: "Keyboard", price: 1500 },
    { id: 4, name: "Monitor", price: 12000 },
    { id: 5, name: "Headphone", price: 2000 }
  ]);

  const totalPrice = products.reduce(
    (total, product) => total + product.price, 0
  );

  const filteredProducts = products.filter(
    (product) => product.price > 2000
  );

  return (
    <div className="bg-green-100 p-6 rounded-xl shadow mb-6">

      <h1 className="text-2xl font-bold text-green-800 mb-4">
        Product Price Details
      </h1>

      <p className="font-bold mb-2">
        Total Products: {products.length}
      </p>

      <p className="text-xl font-bold text-green-700 mb-4">
        Total Price: ₹{totalPrice.toLocaleString("en-IN")}
      </p>

      <h2 className="font-bold mb-2">All Products</h2>

      {products.map((product) => (
        <div key={product.id} className="bg-white p-3 rounded-lg mb-2">
          <h2 className="font-bold">{product.name}</h2>
          <p>Price: ₹{product.price}</p>
        </div>
      ))}

      <h2 className="font-bold mt-4 mb-2">
        Products Above ₹2,000
      </h2>

      {filteredProducts.map((product) => (
        <div key={product.id} className="bg-white p-3 rounded-lg mb-2">
          {product.name} - ₹{product.price}
        </div>
      ))}

    </div>
  );
};

export default Product;
