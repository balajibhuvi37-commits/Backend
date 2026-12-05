
const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm px-6 md:px-12 py-4 flex justify-between items-center">

      <h1 className="text-2xl font-bold text-blue-700">
        🏠 Rentora
      </h1>

      <div className="hidden md:flex gap-8 text-gray-600 font-medium">
        <a href="#" className="hover:text-blue-600">Home</a>
        <a href="#" className="hover:text-blue-600">Rent House</a>
        <a href="#" className="hover:text-blue-600">About</a>
        <a href="#" className="hover:text-blue-600">Contact</a>
      </div>

      <div className="flex gap-3">
        <button className="text-blue-700 font-semibold">
          Login
        </button>

        <button className="bg-blue-700 text-white px-5 py-2 rounded-lg hover:bg-blue-800">
          Sign Up
        </button>
      </div>

    </nav>
  );
};

export default Navbar;
