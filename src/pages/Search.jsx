import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
}

export default function Search() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useState({ flightNumber: '', airlineName: '', estDepartureTimeFrom: '', estDepartureTimeTo: '' });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookingStatus, setBookingStatus] = useState({});

  const handleChange = (e) => setParams({ ...params, [e.target.name]: e.target.value });

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const searchParams = { ...params };
      if (searchParams.estDepartureTimeFrom) searchParams.estDepartureTimeFrom += ':00Z';
      if (searchParams.estDepartureTimeTo) searchParams.estDepartureTimeTo += ':00Z';
      const data = await api.searchFlights(searchParams);
      setResults(data.items || []);
    } catch {
      setError('Error al buscar vuelos. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (flight) => {
    if (!isAuth) { navigate('/login'); return; }
    setBookingStatus((s) => ({ ...s, [flight.id]: { loading: true } }));
    try {
      const { id } = await api.bookFlight(flight.id);
      const ids = JSON.parse(localStorage.getItem('bookingIds') || '[]');
      localStorage.setItem('bookingIds', JSON.stringify([...ids, id]));
      setBookingStatus((s) => ({ ...s, [flight.id]: { success: `Reserva confirmada (ID: ${id})` } }));
    } catch (err) {
      const detail = err?.data?.detail || err?.data?.message || 'No se pudo reservar.';
      const d = (typeof detail === 'string' ? detail : '').toLowerCase();
      let msg = typeof detail === 'string' ? detail : 'No se pudo reservar.';
      if (d.includes('past') || d.includes('departed') || d.includes('already') || d.includes('pasado')) {
        msg = 'Este vuelo ya despegó. Elige un vuelo con fecha futura.';
      } else if (d.includes('overlap') || d.includes('superpuest') || d.includes('conflict')) {
        msg = 'Horario superpuesto con otra reserva. Verifica tus fechas y horarios.';
      } else if (d.includes('seats') || d.includes('asientos')) {
        msg = 'No hay asientos disponibles en este vuelo.';
      }
      setBookingStatus((s) => ({ ...s, [flight.id]: { error: msg } }));
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Encuentra tu vuelo</h1>
        <p className="text-gray-500 mt-1 text-sm">Busca por número de vuelo o aerolínea</p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Número de vuelo" name="flightNumber" placeholder="Ej. LA123" value={params.flightNumber} onChange={handleChange} />
          <Field label="Aerolínea" name="airlineName" placeholder="Ej. LATAM" value={params.airlineName} onChange={handleChange} />
          <Field label="Salida desde" name="estDepartureTimeFrom" type="datetime-local" value={params.estDepartureTimeFrom} onChange={handleChange} />
          <Field label="Salida hasta" name="estDepartureTimeTo" type="datetime-local" value={params.estDepartureTimeTo} onChange={handleChange} />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full sm:w-auto bg-sky-600 hover:bg-sky-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Buscando...' : 'Buscar vuelos'}
        </button>
      </form>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {/* Results */}
      {results !== null && (
        results.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-3">🔍</p>
            <p className="font-medium text-gray-500">Sin resultados</p>
            <p className="text-sm mt-1">Prueba con otros filtros</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-medium uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Vuelo</th>
                  <th className="px-4 py-3 text-left">Aerolínea</th>
                  <th className="px-4 py-3 text-left">Salida</th>
                  <th className="px-4 py-3 text-left">Llegada</th>
                  <th className="px-4 py-3 text-left">Asientos</th>
                  <th className="px-4 py-3 text-left">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {results.map((f) => {
                  const bs = bookingStatus[f.id] || {};
                  return (
                    <tr key={f.id} className="bg-white hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-medium text-gray-800">{f.flightNumber}</td>
                      <td className="px-4 py-3 text-gray-700">{f.airlineName}</td>
                      <td className="px-4 py-3 text-gray-600">{fmtDate(f.estDepartureTime)}</td>
                      <td className="px-4 py-3 text-gray-600">{fmtDate(f.estArrivalTime)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${f.availableSeats > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                          {f.availableSeats}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {bs.success ? (
                          <span className="text-green-600 text-xs font-medium">{bs.success}</span>
                        ) : bs.error ? (
                          <span className="text-red-500 text-xs">{bs.error}</span>
                        ) : (
                          <button
                            onClick={() => handleBook(f)}
                            disabled={bs.loading || f.availableSeats === 0}
                            className="bg-sky-600 hover:bg-sky-700 text-white text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {bs.loading ? '...' : 'Reservar'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        {...props}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
      />
    </div>
  );
}
