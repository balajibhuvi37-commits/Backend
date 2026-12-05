import { useState, useEffect } from "react";

const FetchProducts = () => {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    fetch("https://dummyjson.com/products?limit=10")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setLoading(false);
      });

  }, []);

  
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-8">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="p-4 border rounded-xl shadow animate-pulse">
            <div className="h-40 bg-gray-200 rounded-lg"></div>
            <div className="h-5 bg-gray-200 rounded mt-4"></div>
            <div className="h-4 bg-gray-200 rounded mt-3 w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  
  if (products.length === 0) {
    return (
      <h2 className="text-center text-2xl font-bold mt-10">
        No Products Found
      </h2>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <h1 className="text-3xl font-bold text-center mb-8">
        Product List
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white p-4 rounded-xl shadow-md hover:shadow-xl transition"
          >
            <img
              src={product.thumbnail}
              alt={product.title}
              className="w-full h-48 object-contain mb-4"
            />

            <h3 className="text-lg font-semibold">
              {product.title}
            </h3>

            <p className="text-green-600 font-bold text-xl mt-2">
              ${product.price}
            </p>

          </div>
        ))}

      </div>
    </div>
  );
};

export default FetchProducts;