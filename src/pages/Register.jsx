import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

function translateRegisterError(detail) {
  if (!detail) return 'Error al registrar usuario.';
  const d = detail.toLowerCase();
  if (d.includes('username already exists') || d.includes('already')) return 'Correo o nombre de usuario ya registrado.';
  if (d.includes('no alphanumeric') || d.includes('alphanumeric')) return 'La contraseña debe contener al menos una letra y un número.';
  if (d.includes('no uppercase') || d.includes('uppercase')) return 'La contraseña debe tener al menos una letra mayúscula.';
  if (d.includes('too short') || d.includes('length')) return 'La contraseña debe tener al menos 8 caracteres.';
  if (d.includes('password')) return `Contraseña inválida: ${detail}`;
  if (d.includes('firstname') || d.includes('lastname') || d.includes('first name') || d.includes('last name') || d.includes('capitalize')) return 'El nombre y apellido deben comenzar con mayúscula.';
  return detail;
}

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim())) {
      setError('Todos los campos son obligatorios.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.register(form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      const detail = err?.data?.detail || err?.data?.message || '';
      setError(translateRegisterError(typeof detail === 'string' ? detail : JSON.stringify(detail)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-6">
          <span className="text-4xl">✈</span>
          <h1 className="text-xl font-semibold text-gray-800 mt-2">Crear cuenta</h1>
          <p className="text-sm text-gray-500">Únete a Fly Away Travel</p>
        </div>

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm text-center">
            ¡Cuenta creada! Redirigiendo al login...
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Correo electrónico" name="email" type="email" value={form.email} onChange={handleChange} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Nombre" name="firstName" value={form.firstName} onChange={handleChange} />
            <Input label="Apellido" name="lastName" value={form.lastName} onChange={handleChange} />
          </div>
          <Input label="Contraseña" name="password" type="password" value={form.password} onChange={handleChange} hint="Mín. 8 caracteres, 1 mayúscula, 1 número" />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-sky-600 hover:underline font-medium">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}

function Input({ label, hint, ...props }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        {...props}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
      />
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}
