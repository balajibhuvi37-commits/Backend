
import { useState } from "react";
import Employee from "./Components/Employee";
import Counter from "./Components/Counter";

const App = () => {

  const [count, setCount] = useState(0);

  const employees = [
    { id: 1, name: "Akash", department: "IT", salary: 30000 },
    { id: 2, name: "bhuvi", department: "HR", salary: 25000 },
    { id: 3, name: "dhana", department: "Developer", salary: 35000 },
    { id: 4, name: "moni", department: "Testing", salary: 28000 },
    { id: 5, name: "Anbu", department: "Finance", salary: 40000 }
  ];

  return (
    <div className="p-5">

      <h1 className="text-2xl font-bold mb-5">
        Employee Management
      </h1>

      <Counter count={count} setCount={setCount} />

      <Employee employees={employees} />

    </div>
  );
};

export default App;
