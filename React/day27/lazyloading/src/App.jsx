
import { useState, useEffect, useMemo } from "react";

const App = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          "https://dummyjson.com/products?limit=100"
        );

        const data = await response.json();
        setProducts(data.products);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    ...new Set(products.map((product) => product.category))
  ];


  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchMatch = product.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const categoryMatch =
        category === "all" || product.category === category;

      return searchMatch && categoryMatch;
    });
  }, [products, search, category]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center mb-8">
        Product Search & Filter
      </h1>

      {/* Search and Category */}
      <div className="flex flex-col md:flex-row gap-4 justify-center mb-8">

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-3 border rounded-lg w-full md:w-80 outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="p-3 border rounded-lg w-full md:w-60 bg-white"
        >
          <option value="all">All Categories</option>

          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

      </div>


      {loading ? (
        <h2 className="text-center text-xl font-semibold">
          Loading...
        </h2>
      ) : filteredProducts.length === 0 ? (
        <h2 className="text-center text-xl text-red-500">
          No products found
        </h2>
      ) : (

        <>
          <p className="text-gray-600 mb-5">
            Total Products: {filteredProducts.length}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {filteredProducts.map((product) => (

              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md p-4 hover:shadow-xl transition"
              >

                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-48 object-contain mb-4"
                />

                <h2 className="text-lg font-bold mb-2">
                  {product.title}
                </h2>

                <p className="text-gray-500 mb-2">
                  {product.category}
                </p>

                <h3 className="text-xl font-bold text-blue-600">
                  ${product.price}
                </h3>

              </div>

            ))}

          </div>
        </>
      )}

    </div>
  );
};

export default App;
