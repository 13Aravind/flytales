const Spinner = () => {
  return (
    <div className="text-center py-10">
      <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-teal-500 mx-auto"></div>
      <p className="mt-4 text-gray-500">Loading...</p>
    </div>
  );
};

export default Spinner;
