import React, { useState } from "react";

const Task10 = () => {
  const [number, setNumber] = useState(10);

  const increment = () => {
    setNumber(number + 5);
  };

  const decrement = () => {
    setNumber(number - 2);
  };

  const multiply = () => {
    setNumber(number * 3);
  };

  const reset = () => {
    setNumber(10);
  };

  return (
    <div className="bg-cyan-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Number Operations</h1>

      <h2 className="text-3xl font-bold text-blue-700 my-4">
        {number}
      </h2>

      <p className="text-lg font-semibold">
        {number % 2 === 0 ? "Even Number" : "Odd Number"}
      </p>

      <button onClick={increment}
        className="bg-green-600 text-white p-2 m-1 rounded">
        +5
      </button>

      <button onClick={decrement}
        className="bg-red-600 text-white p-2 m-1 rounded">
        -2
      </button>

      <button onClick={multiply}
        className="bg-blue-600 text-white p-2 m-1 rounded">
        ×3
      </button>

      <button onClick={reset}
        className="bg-gray-700 text-white p-2 m-1 rounded">
        Reset
      </button>
    </div>
  );
};

export default Task10;