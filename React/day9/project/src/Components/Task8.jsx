import React, { useState } from "react";

const Task8 = () => {
  const [isActive, setIsActive] = useState(false);

  const toggleStatus = () => {
    setIsActive(!isActive);
  };

  return (
    <div className="bg-teal-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Boolean Toggle</h1>

      <h2 className="text-xl font-bold">
        {isActive ? "Active" : "Inactive"}
      </h2>

      <button
        onClick={toggleStatus}
        className="bg-teal-600 text-white px-4 py-2 mt-3 rounded"
      >
        Toggle Status
      </button>
    </div>
  );
};

export default Task8;