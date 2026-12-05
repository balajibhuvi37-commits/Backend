import React, { useState } from "react";

const Task5 = () => {
  const [student, setStudent] = useState({
    name: "Arun",
    age: 22,
    city: "Chennai"
  });

  const addCountry = () => {
    setStudent({
      ...student,
      country: "India"
    });
  };

  return (
    <div className="bg-purple-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Student Details</h1>

      <p>Name: {student.name}</p>
      <p>Age: {student.age}</p>
      <p>City: {student.city}</p>
      <p>Country: {student.country}</p>

      <button
        onClick={addCountry}
        className="bg-purple-600 text-white px-4 py-2 mt-3 rounded"
      >
        Add Country
      </button>
    </div>
  );
};

export default Task5;