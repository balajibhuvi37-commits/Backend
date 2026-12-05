
import { useNavigate } from "react-router-dom";
import products from "./products";

const ProductList = () => {

  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <h1 className="text-3xl font-bold text-center text-blue-700 mb-8">
        Product List
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {products.map((product) => (

          <div key={product.id}
            className="bg-white shadow-lg rounded-xl p-6">

            <h2 className="text-xl font-bold">
              {product.name}
            </h2>

            <p className="text-green-600 font-bold mt-2">
              ₹{product.price}
            </p>

            <button
              onClick={() => navigate(`/product/${product.id}`)}
              className="bg-blue-600 hover:bg-blue-800 text-white px-5 py-2 rounded-lg mt-4"
            >
              View Details
            </button>

          </div>

        ))}

      </div>
    </div>
  );
};

export default ProductList;
