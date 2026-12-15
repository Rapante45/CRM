import { Navigate, Route, Routes } from 'react-router-dom';
import { RutaProtegida } from './auth/RutaProtegida';
import { Layout } from './components/Layout';
import { MODULOS } from './modulos';
import { FichaCliente } from './pages/clientes/FichaCliente';
import { FormCliente } from './pages/clientes/FormCliente';
import { ListaClientes } from './pages/clientes/ListaClientes';
import { EnConstruccion } from './pages/EnConstruccion';
import { FichaProspecto } from './pages/prospectos/FichaProspecto';
import { ListaProspectos } from './pages/prospectos/ListaProspectos';
import { Inicio } from './pages/Inicio';
import { Login } from './pages/Login';
import { Usuarios } from './pages/Usuarios';

// Pantalla principal de cada módulo construido
const PANTALLAS: Record<string, React.ComponentType> = {
  '/': Inicio,
  '/prospectos': ListaProspectos,
  '/clientes': ListaClientes,
  '/usuarios': Usuarios,
};

// Pantallas internas de un módulo (heredan los roles del módulo)
const SUBRUTAS: { modulo: string; ruta: string; Pantalla: React.ComponentType }[] = [
  { modulo: '/prospectos', ruta: '/prospectos/:id', Pantalla: FichaProspecto },
  { modulo: '/clientes', ruta: '/clientes/nuevo', Pantalla: FormCliente },
  { modulo: '/clientes', ruta: '/clientes/:id', Pantalla: FichaCliente },
  { modulo: '/clientes', ruta: '/clientes/:id/editar', Pantalla: FormCliente },
];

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
        {SUBRUTAS.map(({ modulo, ruta, Pantalla }) => (
          <Route
            key={ruta}
            path={ruta}
            element={
              <RutaProtegida roles={MODULOS.find((m) => m.ruta === modulo)!.roles}>
                <Pantalla />
              </RutaProtegida>
            }
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
