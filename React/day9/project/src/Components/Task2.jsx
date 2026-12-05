import React, { useState } from "react";

const Task2 = () => {
  const [colors, setColors] = useState([
    "Red",
    "Blue",
    "Green"
  ]);

  const addColor = () => {
    setColors([...colors, "Yellow"]);
  };

  return (
    <div className="bg-blue-200 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Colors</h1>

      {colors.map((color, index) => (
        <p key={index}>{color}</p>
      ))}

      <button
        onClick={addColor}
        className="bg-green-600 text-white px-4 py-2 mt-3 rounded"
      >
        Add Color
      </button>
    </div>
  );
};

export default Task2; 