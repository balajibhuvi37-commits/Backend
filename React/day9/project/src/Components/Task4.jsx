import React, { useState } from "react";

const Task4 = () => {
  const [cities, setCities] = useState([
    "Chennai",
    "Mumbai",
    "Delhi",
    "Bangalore",
    "Hyderabad"
  ]);

  const deleteCity = () => {
    setCities(cities.filter((city) => city !== "Chennai"));
  };

  return (
    <div className="bg-red-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Cities</h1>

      {cities.map((city, index) => (
        <p key={index}>{city}</p>
      ))}

      <button
        onClick={deleteCity}
        className="bg-red-600 text-white px-4 py-2 mt-3 rounded"
      >
        Delete Chennai
      </button>
    </div>
  );
};

export default Task4;