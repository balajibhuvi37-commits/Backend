
import StudentProfile from "./Components/Studentprofile";
import Employee from "./Components/Employee";
import Product from "./Components/Product";
import StudentList from "./Components/Studentlist";

import Header from "./Components/Header";
import CourseDetails from "./Components/Course";
import Footer from "./Components/Footer";

const App = () => {

  return (
    <div className="max-w-3xl mx-auto p-4">

      <StudentProfile />

      <Employee />

      <Product />

      <StudentList />

      <Header />

      <CourseDetails />

      <Footer />

    </div>
  );
};

export default App;
