
import { useState, useEffect } from "react";

const App = () => {

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  // Fetch API
  useEffect(() => {

    const fetchProducts = async () => {
      try {
        const response = await fetch("https://dummyjson.com/products?limit=0");
        const data = await response.json();

        setProducts(data.products);

      } catch (error) {
        console.log(error);
      }
    };

    fetchProducts();

  }, []);

  // Categories
  const categories = [
    "all",
    ...new Set(products.map((e) => e.category))
  ];

  // Search, Filter and Sort
  const filteredProducts = products
    .filter((e) =>
      e.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter((e) =>
      category === "all" ? true : e.category === category
    )
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  // Theme
  const handleTheme = () => {
    setDarkMode((prev) => !prev);
  };

  return (
    <div className={`min-h-screen p-5 ${
      darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-black"
    }`}>

      <h1 className="text-2xl font-bold text-center mb-5">
        Product Management
      </h1>

      <button
        onClick={handleTheme}
        className="bg-blue-500 text-white p-2 rounded mb-5"
      >
        {darkMode ? "Light Mode" : "Dark Mode"}
      </button>

      <h2 className="text-xl font-bold mb-3">
        Total Products: {products.length}
      </h2>

      {/* Search */}
      <input
        type="text"
        placeholder="Search Product"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border p-2 m-2 rounded text-black"
      />

      {/* Category */}
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="border p-2 m-2 rounded text-black"
      >
        {categories.map((e) => (
          <option key={e} value={e}>
            {e}
          </option>
        ))}
      </select>

      {/* Sort */}
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        className="border p-2 m-2 rounded text-black"
      >
        <option value="">Default</option>
        <option value="low">Low to High</option>
        <option value="high">High to Low</option>
      </select>

      {/* Products */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

        {filteredProducts.map((e) => (

          <div
            key={e.id}
            className="border p-3 rounded shadow"
          >

            <img
              src={e.thumbnail}
              alt={e.title}
              className="w-full h-40 object-contain"
            />

            <h2 className="font-bold mt-2">
              {e.title}
            </h2>

            <p>{e.category}</p>

            <p className="text-green-600 font-bold">
              ${e.price}
            </p>

            <p>Rating: {e.rating}</p>

          </div>

        ))}

      </div>

      {filteredProducts.length === 0 && (
        <p className="text-center mt-5">
          No Products Found
        </p>
      )}

    </div>
  );
};

export default App;
