
import { useState } from "react";
import Navbar from "../components/Navbar";

const Home = () => {

  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");

  const handleSearch = () => {
    console.log("Location:", location);
    console.log("Budget:", budget);
  };

  return (
    <div className="min-h-screen bg-gray-50">

      <Navbar />

      {/* Hero Section */}

      <section className="bg-blue-900 text-white py-24 px-6 text-center">

        <h1 className="text-4xl md:text-5xl font-bold">
          Find Your Perfect Rental Home
        </h1>

        <p className="mt-5 text-blue-100 text-lg">
          Discover affordable houses across Chennai.
        </p>

        {/* Search Box */}

        <div className="max-w-3xl mx-auto mt-10 bg-white p-4 rounded-xl shadow-lg flex flex-col md:flex-row gap-3">

          <input
            type="text"
            placeholder="Enter location (e.g. Chennai, Tambaram)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="flex-1 p-3 text-gray-800 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="p-3 text-gray-700 border rounded-lg"
          >
            <option value="">Select Budget</option>
            <option value="10000">Below ₹10,000</option>
            <option value="20000">Below ₹20,000</option>
            <option value="30000">Below ₹30,000</option>
            <option value="50000">Below ₹50,000</option>
          </select>

          <button
            onClick={handleSearch}
            className="bg-blue-700 text-white px-8 py-3 rounded-lg hover:bg-blue-800"
          >
            Search
          </button>

        </div>

      </section>

      {/* Welcome Section */}

      <section className="max-w-6xl mx-auto px-6 py-16">

        <h2 className="text-3xl font-bold text-gray-800">
          Welcome to Rentora
        </h2>

        <p className="text-gray-600 mt-4 leading-7">
          Find rental houses in your preferred Chennai location.
          Explore property photos, monthly rent, facilities and
          nearby places before choosing your next home.
        </p>

      </section>

    </div>
  );
};

export default Home;
