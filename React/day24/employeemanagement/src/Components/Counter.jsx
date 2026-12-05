
const Counter = ({ count, setCount }) => {

  console.log("Counter Component Rendered");

  const handleIncrement = () => {
    setCount((prev) => prev + 1);
  };

  const handleDecrement = () => {
    setCount((prev) => prev - 1);
  };

  return (
    <div className="border p-4 rounded">

      <h2 className="text-xl font-bold mb-3">
        Counter: {count}
      </h2>

      <button
        onClick={handleIncrement}
        className="bg-green-500 text-white p-2 rounded mr-2"
      >
        Increment +
      </button>

      <button
        onClick={handleDecrement}
        className="bg-red-700 text-white p-2 rounded"
      >
        Decrement -
      </button>

    </div>
  );
};

export default Counter;
