
import { useParams } from "react-router-dom";
import products from "./products";

const SingleProduct = () => {

  const { id } = useParams();

  const product = products.find(
    (item) => item.id === Number(id)
  );

  if (!product) {
    return (
      <h1 className="text-red-600 text-2xl p-5">
        Product Not Found
      </h1>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">

      <div className="bg-white shadow-xl rounded-2xl p-10 w-96">

        <h1 className="text-3xl font-bold text-blue-700 mb-5">
          Product Details
        </h1>

        <p className="mb-3">ID: {product.id}</p>

        <p className="mb-3">Name: {product.name}</p>

        <p className="text-green-600 text-xl font-bold">
          Price: ₹{product.price}
        </p>

      </div>
    </div>
  );
};

export default SingleProduct;
