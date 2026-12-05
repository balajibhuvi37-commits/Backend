
import React from "react";
import Employee from "./Components/Employee.jsx";
import Product from "./Components/Product.jsx";
import Student from "./Components/Student.jsx";

const App = () => {

  return (
    <div className="bg-gray-200 min-h-screen p-6">

      <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
        React JS Day 10 Practice
      </h1>

      <Employee />

      <Product />

      <Student />

    </div>
  );
};

export default App;
  