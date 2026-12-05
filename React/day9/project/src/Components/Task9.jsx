import React, { useState } from "react";

const Task9 = () => {
  const [student, setStudent] = useState({
    name: "Arun",
    age: 0,
    city: null,
    phone: undefined
  });

  return (
    <div className="bg-pink-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Student Details</h1>

      <p>Name: {student.name ?? "Not Available"}</p>
      <p>Age: {student.age ?? "Not Available"}</p>
      <p>City: {student.city ?? "Not Available"}</p>
      <p>Phone: {student.phone ?? "Not Available"}</p>
    </div>
  );
};

export default Task9;