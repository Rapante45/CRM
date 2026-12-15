import { Navigate, Route, Routes } from 'react-router-dom';
import { RutaProtegida } from './auth/RutaProtegida';
import { Layout } from './components/Layout';
import { MODULOS } from './modulos';
import { Clientes } from './pages/Clientes';
import { EnConstruccion } from './pages/EnConstruccion';
import { Inicio } from './pages/Inicio';
import { Login } from './pages/Login';
import { Usuarios } from './pages/Usuarios';

const PANTALLAS: Record<string, React.ComponentType> = {
  '/': Inicio,
  '/clientes': Clientes,
  '/usuarios': Usuarios,
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }
      >
        {MODULOS.map((m) => {
          const Pantalla = PANTALLAS[m.ruta];
          return (
            <Route
              key={m.ruta}
              path={m.ruta}
              element={
                <RutaProtegida roles={m.roles}>
                  {m.listo && Pantalla ? <Pantalla /> : <EnConstruccion modulo={m} />}
                </RutaProtegida>
              }
            />
          );
        })}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
