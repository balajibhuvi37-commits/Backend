
const Product = () => {

  const product = {
    id: "P101",
    name: "Galaxy S24",
    price: 20000,
    brand: "Samsung",
    category: "Electronics"
  };

  return (
    <div className="bg-purple-100 p-6 rounded-xl m-4">
      <h1 className="text-2xl font-bold text-purple-800">
        {product.name}
      </h1>

      <h2 className="text-lg font-semibold">
        {product.brand} Smartphone
      </h2>

      <p>Brand: {product.brand}</p>
      <p>Category: {product.category}</p>
      <p>Product ID: {product.id}</p>

      <h2 className="text-xl font-bold text-green-700">
        ₹{product.price * 0.9}
      </h2>

      <p className="line-through text-gray-500">
        Original price: ₹{product.price}
      </p>
    </div>
  );
};

export default Product;
