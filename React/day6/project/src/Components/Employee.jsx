
const Employee = () => {

  let name = "Priya";
  let id = "EMP101";
  let designation = "React Developer";
  let salary = "₹35,000";
  let company = "TCS";

  return (
    <div className="bg-green-100 p-6 rounded-xl m-4">
      <h1 className="text-2xl font-bold text-green-800">
        Employee Details
      </h1>

      <p>Employee ID: {id}</p>
      <p>Name: {name}</p>
      <p>Designation: {designation}</p>
      <p>Salary: {salary}</p>
      <p>Company: {company}</p>
    </div>
  );
};

export default Employee;
