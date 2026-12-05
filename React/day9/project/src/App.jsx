import Task1 from "./Components/Task1";
import Task2 from "./Components/Task2";
import Task3 from "./Components/Task3";
import Task4 from "./Components/Task4";
import Task5 from "./Components/Task5";
import Task6 from "./Components/Task6";
import Task7 from "./Components/Task7";
import Task8 from "./Components/Task8";
import Task9 from "./Components/Task9";
import Task10 from "./Components/Task10";

const App = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center text-blue-700 mb-8">
        React JS – 10 Practice Tasks
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <Task1 />
        <Task2 />
        <Task3 />
        <Task4 />
        <Task5 />
        <Task6 />
        <Task7 />
        <Task8 />
        <Task9 />
        <Task10 />

      </div>

    </div>
  );
};

export default App;