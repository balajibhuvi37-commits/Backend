import React, { useState } from "react";

const Task7 = () => {
  const [mobiles, setMobiles] = useState([
    { id: 1, brand: "Samsung", price: 30000 },
    { id: 2, brand: "Apple", price: 70000 },
    { id: 3, brand: "OnePlus", price: 40000 }
    
  ]);

  const addMobile = () => {
    setMobiles([
      ...mobiles,
      { id: 4, brand: "Vivo", price: 25000 }
    ]);
  };

  const updateMobile = () => {
    setMobiles(
      mobiles.map((mobile) =>
        mobile.id === 2
          ? { ...mobile, price: 80000 }
          : mobile
      )
    );
  };

  const deleteMobile = () => {
    setMobiles(
      mobiles.filter((mobile) => mobile.id !== 3)
    );
  };

  return (
    <div className="bg-indigo-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Mobile CRUD</h1>

      {mobiles.map((mobile) => (
        <div key={mobile.id} className="bg-white p-3 m-2 rounded">
          <p>ID: {mobile.id}</p>
          <p>Brand: {mobile.brand}</p>
          <p>Price: ₹{mobile.price}</p>
        </div>
      ))}

      <button onClick={addMobile}
        className="bg-green-600 text-white p-2 m-1 rounded">
        Add Mobile
      </button>

      <button onClick={updateMobile}
        className="bg-blue-600 text-white p-2 m-1 rounded">
        Update ID 2
      </button>

      <button onClick={deleteMobile}
        className="bg-red-600 text-white p-2 m-1 rounded">
        Delete ID 3
      </button>
    </div>
  );
};

export default Task7;