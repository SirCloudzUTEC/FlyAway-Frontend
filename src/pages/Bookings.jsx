import { useState, useEffect } from 'react';
import { api } from '../api/client';

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = JSON.parse(localStorage.getItem('bookingIds') || '[]');
    if (!ids.length) { setLoading(false); return; }

    Promise.all(ids.map((id) => api.getBooking(id).catch(() => null)))
      .then((results) => setBookings(results.filter(Boolean)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Mis Reservas</h1>

      {loading && (
        <div className="text-center py-12 text-gray-400">Cargando reservas...</div>
      )}

      {!loading && bookings.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">🎫</p>
          <p className="font-medium text-gray-500">Sin reservas aún</p>
          <p className="text-sm mt-1">Busca un vuelo y haz tu primera reserva</p>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="grid gap-4">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-sky-600 uppercase tracking-wide">Reserva #{b.id}</p>
                  <p className="font-mono font-bold text-gray-800 text-lg mt-0.5">{b.flightNumber}</p>
                </div>
                <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full font-medium">Confirmado</span>
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <Info label="Salida" value={fmtDate(b.estDepartureTime)} />
                <Info label="Llegada" value={fmtDate(b.estArrivalTime)} />
                <Info label="Fecha de reserva" value={fmtDate(b.bookingDate)} />
                <Info label="Pasajero" value={`${b.customerFirstName} ${b.customerLastName}`} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="text-gray-700 mt-0.5">{value}</p>
    </div>
  );
}
