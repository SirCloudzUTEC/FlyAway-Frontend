import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAuth } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-semibold text-sky-600 text-lg">
          <span className="text-2xl">✈</span> Fly Away
        </Link>
        <div className="flex items-center gap-4">
          {isAuth ? (
            <>
              <span className="text-sm text-gray-500">Hola, {user?.firstName || user?.first_name || user?.name || user?.username?.split('@')[0]}</span>
              <Link to="/bookings" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">Mis Reservas</Link>
              <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700 transition-colors">Salir</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">Iniciar sesión</Link>
              <Link to="/register" className="text-sm bg-sky-600 text-white px-3 py-1.5 rounded-lg hover:bg-sky-700 transition-colors">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
