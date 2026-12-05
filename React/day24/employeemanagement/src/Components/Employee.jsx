
import React from "react";

const Employee = ({ employees }) => {

  console.log("Employee Component Rendered");

  return (
    <div className="mt-5">

      <h2 className="text-xl font-bold mb-3">
        Employee Details
      </h2>

      {employees.map((emp) => (

        <div key={emp.id} className="border p-3 m-2 rounded">

          <h3 className="font-bold">{emp.name}</h3>

          <p>Department: {emp.department}</p>

          <p>Salary: ₹{emp.salary}</p>

        </div>

      ))}

    </div>
  );
};

export default React.memo(Employee);
