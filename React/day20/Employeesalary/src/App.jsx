
import { useState, useEffect, useRef } from "react";

const App = () => {
  const nameRef = useRef(null);
  const departmentRef = useRef(null);
  const salaryRef = useRef(null);

  const [employees, setEmployees] = useState([]);
  const [editId, setEditId] = useState(null);


  useEffect(() => {
    const savedEmployees = JSON.parse(
      localStorage.getItem("employees") || "[]"
    );

    setEmployees(savedEmployees);
  }, []);


  useEffect(() => {
    localStorage.setItem("employees", JSON.stringify(employees));
  }, [employees]);

  const handleSubmit = () => {
    const name = nameRef.current.value.trim();
    const department = departmentRef.current.value.trim();
    const salary = Number(salaryRef.current.value);

    if (!name || !department || !salary || salary <= 0) {
      alert("Please enter valid details");
      return;
    }

    if (editId !== null) {
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === editId
            ? { ...emp, name, department, salary }
            : emp
        )
      );

      setEditId(null);
    } else {
      const newEmployee = {
        id: Date.now(),
        name,
        department,
        salary
      };

      setEmployees((prev) => [...prev, newEmployee]);
    }

    nameRef.current.value = "";
    departmentRef.current.value = "";
    salaryRef.current.value = "";
  };

  // Edit
  const handleEdit = (emp) => {
    nameRef.current.value = emp.name;
    departmentRef.current.value = emp.department;
    salaryRef.current.value = emp.salary;

    setEditId(emp.id);
  };


  const handleDelete = (id) => {
    setEmployees((prev) =>
      prev.filter((emp) => emp.id !== id)
    );
  };

 
  const filteredEmployees = employees.filter(
    (emp) => emp.salary > 25000
  );


  const totalSalary = employees.reduce(
    (total, emp) => total + emp.salary,
    0
  );

  return (
    <div className="min-h-screen bg-slate-100 p-6">

      <div className="mx-auto max-w-5xl">

        <h1 className="mb-6 text-center text-3xl font-bold text-slate-800">
          Employee Salary Management
        </h1>

        {/* Form */}
        <div className="mb-8 rounded-xl bg-white p-6 shadow-md">

          <h2 className="mb-4 text-xl font-semibold">
            Employee Details
          </h2>

          <div className="grid gap-4 md:grid-cols-3">

            <input
              ref={nameRef}
              type="text"
              placeholder="Employee Name"
              className="rounded-lg border p-3 outline-none focus:border-blue-500"
            />

            <input
              ref={departmentRef}
              type="text"
              placeholder="Department"
              className="rounded-lg border p-3 outline-none focus:border-blue-500"
            />

            <input
              ref={salaryRef}
              type="number"
              placeholder="Salary"
              className="rounded-lg border p-3 outline-none focus:border-blue-500"
            />

          </div>

          <button
            onClick={handleSubmit}
            className="mt-5 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            {editId !== null ? "Update Employee" : "Add Employee"}
          </button>

        </div>


        <div className="mb-8 rounded-xl bg-blue-600 p-6 text-white shadow-md">

          <h2 className="text-lg font-medium">
            Total Employee Salary
          </h2>

          <p className="mt-2 text-3xl font-bold">
            ₹{totalSalary.toLocaleString("en-IN")}
          </p>

        </div>


        <div className="mb-8 rounded-xl bg-white p-6 shadow-md">

          <h2 className="mb-4 text-xl font-bold">
            All Employees ({employees.length})
          </h2>

          {employees.map((emp) => (
            <div
              key={emp.id}
              className="mb-3 flex flex-col justify-between gap-3 rounded-lg border p-4 md:flex-row md:items-center"
            >

              <div>
                <h3 className="font-bold text-slate-800">
                  {emp.name}
                </h3>

                <p className="text-sm text-slate-500">
                  {emp.department}
                </p>

                <p className="font-semibold text-green-600">
                  ₹{emp.salary.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="flex gap-2">

                <button
                  onClick={() => handleEdit(emp)}
                  className="rounded-lg bg-yellow-500 px-4 py-2 text-white hover:bg-yellow-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(emp.id)}
                  className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  Delete
                </button>

              </div>

            </div>
          ))}

          {employees.length === 0 && (
            <p className="text-slate-500">No employees found.</p>
          )}

        </div>


        <div className="rounded-xl bg-white p-6 shadow-md">

          <h2 className="mb-4 text-xl font-bold">
            Salary Above ₹25,000
          </h2>

          {filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              className="mb-2 rounded-lg bg-green-50 p-4"
            >
              <p className="font-semibold">{emp.name}</p>
              <p className="text-green-700">
                ₹{emp.salary.toLocaleString("en-IN")}
              </p>
            </div>
          ))}

          {filteredEmployees.length === 0 && (
            <p className="text-slate-500">
              No employees above ₹25,000.
            </p>
          )}

        </div>

      </div>
    </div>
  );
};

export default App;
