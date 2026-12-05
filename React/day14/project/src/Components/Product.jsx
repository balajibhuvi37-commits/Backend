
import React, { useState, useEffect } from "react";

function Products() {

  const [showDatas, setShowDatas] = useState([]);

  useEffect(function () {

    fetch("https://dummyjson.com/products?limit=3")
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        setShowDatas(data.products);
      });

  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center mb-6">
        Product List
      </h1>

      {/* Product Count */}
      <h2 className="text-xl font-semibold mb-5 text-center">
        Total products: {showDatas.length}
      </h2>

      {/* Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {showDatas.map(function (product) {

          return (
            <div
              key={product.id}
              className="bg-white p-5 rounded-xl shadow-lg"
            >

              <img
                src={product.thumbnail}
                alt={product.title}
                className="w-full h-48 object-contain"
              />

              <h2 className="text-xl font-bold mt-3">
                {product.title}
              </h2>

              <p className="text-gray-600 mt-2">
                {product.description}
              </p>

              <h3 className="text-lg font-bold text-green-600 mt-3">
                ${product.price}
              </h3>

            </div>
          );

        })}

      </div>

    </div>
  );
}

export default Products;
