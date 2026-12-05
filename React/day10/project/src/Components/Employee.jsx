
import React, { useState } from "react";

const Employee = () => {

  const [employees, setEmployees] = useState([
    { id: 1, name: "Arun", salary: 25000 },
    { id: 2, name: "Bala", salary: 45000 },
    { id: 3, name: "Kumar", salary: 60000 },
    { id: 4, name: "Vijay", salary: 35000 },
    { id: 5, name: "Priya", salary: 55000 }
  ]);

  const [show, setShow] = useState(false);

  const filteredEmployees = employees.filter(
    (emp) => emp.salary > 40000
  );

  return (
    <div className="bg-blue-100 p-6 rounded-xl shadow mb-6">

      <h1 className="text-2xl font-bold text-blue-800 mb-4">
        Employee Salary Filter
      </h1>

      <button
        onClick={() => setShow(!show)}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-4"
      >
        {show ? "Show All" : "Filter Salary Above 40000"}
      </button>

      {(show ? filteredEmployees : employees).map((emp) => (
        <div key={emp.id} className="bg-white p-3 rounded-lg mb-2">
          <h2 className="font-bold">{emp.name}</h2>
          <p>Salary: ₹{emp.salary}</p>
        </div>
      ))}

    </div>
  );
};

export default Employee;
