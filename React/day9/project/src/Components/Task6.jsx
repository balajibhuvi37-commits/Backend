import React, { useState } from "react";

const Task6 = () => {
  const [mobile, setMobile] = useState({
    brand: "Samsung",
    model: "S25",
    price: 50000,
    color: "Black"
  });

  const updatePrice = () => {
    setMobile({
      ...mobile,
      price: 60000
    });
  };

  const deleteColor = () => {
    setMobile((prev) => {
      const { color, ...rest } = prev;
      return rest;
    });
  };

  return (
    <div className="bg-orange-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Mobile Details</h1>

      <p>Brand: {mobile.brand}</p>
      <p>Model: {mobile.model}</p>
      <p>Price: {mobile.price}</p>
      <p>Color: {mobile.color ?? "Deleted"}</p>

      <button
        onClick={updatePrice}
        className="bg-orange-600 text-white px-4 py-2 m-2 rounded"
      >
        Update Price
      </button>

      <button
        onClick={deleteColor}
        className="bg-red-600 text-white px-4 py-2 m-2 rounded"
      >
        Delete Color
      </button>
    </div>
  );
};

export default Task6;