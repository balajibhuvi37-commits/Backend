
const StudentList = () => {

  const students = [
    "Arun",
    "Priya",
    "Karthik",
    "Divya",
    "Sanjay"
  ];

  return (
    <div className="bg-yellow-100 p-6 rounded-xl m-4">
      <h1 className="text-2xl font-bold text-yellow-800">
        Student List
      </h1>

      <ul className="list-disc pl-6">
        {students.map((student, index) => (
          <li key={index} className="p-2">
            {student}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StudentList;
