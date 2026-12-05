import React, { useState } from "react";

const Task1 = () => {
  const [languages, setLanguages] = useState([
    "JavaScript",
    "Python",
    "Java",
    "C++",
    "React"
  ]);

  return (
    <div className="bg-pink-100 p-5 m-4 rounded-xl">
      <h1 className="text-2xl font-bold">Programming Languages</h1>

      {languages.map((lang, index) => (
        <p key={index} className="text-lg text-blue-700">
          {lang}
        </p>
      ))}
    </div>
  );
};

export default Task1;