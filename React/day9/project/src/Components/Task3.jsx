import React, { useState } from "react";

const Task3 = () => {
  const [fruits, setFruits] = useState([
    "Apple",
    "Banana",
    "Orange",
    "Grapes"
  ]);

  const updateFruit = () => {
    setFruits(
      fruits.map((fruit) =>
        fruit === "Apple" ? "Mango" : fruit
      )
    );
  };

  return (
    <div className="bg-violet-500 p-5 m-4 rounded-xl">
      <h1 className="text-2xl  tfont-bold">Fruits</h1>

      {fruits.map((fruit, index) => (
        <p key={index}>{fruit}</p>
      ))}

      <button
        onClick={updateFruit}
        className="bg-yellow-600 text-white px-4 py-2 mt-3 rounded"
      >
        Update Fruit
      </button>
    </div>
  );
};

export default Task3;