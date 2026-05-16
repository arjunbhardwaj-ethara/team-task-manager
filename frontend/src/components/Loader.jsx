const Loader = ({ fullScreen = false }) => (
  <div className={`grid place-items-center ${fullScreen ? 'min-h-screen' : 'min-h-60'}`}>
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
  </div>
);

export default Loader;
