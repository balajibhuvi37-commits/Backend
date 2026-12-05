
import { useState } from "react";

const Counter = () => {

  const [count, setCount] = useState(0);

  const increment = () => {
    setCount((prev) => prev + 1);
  };

  const decrement = () => {
    setCount((prev) => prev - 1);
  };

  const reset = () => {
    setCount(0);
  };

  return (
    <div className="min-h-screen bg-blue-50 flex justify-center items-center">

      <div className="bg-white shadow-xl rounded-2xl p-10 text-center">

        <h1 className="text-3xl font-bold text-blue-700 mb-6">
          Counter App
        </h1>

        <h2 className="text-5xl font-bold text-gray-800 mb-8">
          {count}
        </h2>

        <div className="flex gap-3 flex-wrap justify-center">

          <button
            onClick={increment}
            className="bg-green-600 hover:bg-green-800 text-white px-5 py-3 rounded-lg"
          >
            Increment +
          </button>

          <button
            onClick={decrement}
            className="bg-red-600 hover:bg-red-800 text-white px-5 py-3 rounded-lg"
          >
            Decrement -
          </button>

          <button
            onClick={reset}
            className="bg-gray-700 hover:bg-gray-900 text-white px-5 py-3 rounded-lg"
          >
            Reset
          </button>

        </div>

      </div>
    </div>
  );
};

export default Counter;
