
import React, { useState } from "react";

const Student = () => {

  const [students, setStudents] = useState([
    { id: 1, name: "Arun", marks: 75 },
    { id: 2, name: "Bala", marks: 85 },
    { id: 3, name: "Kumar", marks: 65 }
  ]);

  const addStudent = () => {

    const newStudent = {
      id: 4,
      name: "Priya",
      marks: 90
    };

    const exists = students.some(
      (student) => student.id === newStudent.id
    );

    if (!exists) {
      setStudents([...students, newStudent]);
    } else {
      alert("Student already exists!");
    }
  };

  const updateStudent = () => {

    setStudents(
      students.map((student) =>
        student.id === 2
          ? { ...student, marks: 95 }
          : student
      )
    );
  };

  const deleteStudent = () => {

    setStudents(
      students.filter((student) => student.id !== 3)
    );
  };

  return (
    <div className="bg-purple-100 p-6 rounded-xl shadow mb-6">

      <h1 className="text-2xl font-bold text-purple-800 mb-4">
        Student Records
      </h1>

      <div className="flex flex-wrap gap-3 mb-5">

        <button
          onClick={addStudent}
          className="bg-green-600 text-white px-4 py-2 rounded-lg"
        >
          Add Student
        </button>

        <button
          onClick={updateStudent}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Update Marks
        </button>

        <button
          onClick={deleteStudent}
          className="bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          Delete Student
        </button>

      </div>

      {students.map((student) => (
        <div key={student.id} className="bg-white p-3 rounded-lg mb-2">

          <h2 className="font-bold">{student.name}</h2>

          <p>ID: {student.id}</p>

          <p>Marks: {student.marks}</p>

        </div>
      ))}

    </div>
  );
};

export default Student;
