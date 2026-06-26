import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function App() {
  const [usuario, setUsuario] = useState(null);
  const [login, setLogin] = useState({
    correo: "",
    password: ""
  });

  const [personas, setPersonas] = useState([]);
  const [seguimientos, setSeguimientos] = useState([]);

  const [formPersona, setFormPersona] = useState({
    nombres: "",
    apellidos: "",
    documento: "",
    edad: "",
    nacionalidad: "",
    situacion: ""
  });

  const [formSeguimiento, setFormSeguimiento] = useState({
    persona_id: "",
    observacion: "",
    estado: "Pendiente"
  });

  const [mensaje, setMensaje] = useState("");
  const [modoDemo, setModoDemo] = useState(false);

  const datosDemo = [
    {
      id: 1,
      nombres: "Carlos",
      apellidos: "Ramírez",
      documento: "12345678",
      edad: 22,
      nacionalidad: "Peruana",
      situacion: "Trabaja limpiando parabrisas en cruce de alto tráfico"
    },
    {
      id: 2,
      nombres: "Luis",
      apellidos: "Gómez",
      documento: "87654321",
      edad: 19,
      nacionalidad: "Venezolana",
      situacion: "Requiere seguimiento por situación de vulnerabilidad"
    }
  ];

  useEffect(() => {
    if (usuario) {
      obtenerPersonas();
    }
  }, [usuario]);

  const iniciarSesion = (e) => {
    e.preventDefault();

    if (login.correo === "admin@demo.com" && login.password === "123456") {
      setUsuario({
        nombre: "Administrador General",
        correo: login.correo
      });
      setMensaje("Sesión iniciada correctamente.");
    } else {
      setMensaje("Credenciales incorrectas. Usa admin@demo.com y 123456.");
    }
  };

  const cerrarSesion = () => {
    setUsuario(null);
    setLogin({
      correo: "",
      password: ""
    });
    setMensaje("");
  };

  const obtenerPersonas = async () => {
    try {
      const response = await fetch(`${API_URL}/personas`);

      if (!response.ok) {
        throw new Error("No se pudo conectar con la base de datos.");
      }

      const data = await response.json();
      setPersonas(data);
      setModoDemo(false);
      setMensaje("Datos cargados desde el backend.");
    } catch (error) {
      console.error(error);
      setPersonas(datosDemo);
      setModoDemo(true);
      setMensaje("Backend o base de datos no disponible. Se activó el modo demostración.");
    }
  };

  const cambiarPersona = (e) => {
    setFormPersona({
      ...formPersona,
      [e.target.name]: e.target.value
    });
  };

  const registrarPersona = async (e) => {
    e.preventDefault();

    if (!formPersona.nombres || !formPersona.apellidos) {
      setMensaje("Los campos nombres y apellidos son obligatorios.");
      return;
    }

    const nuevaPersona = {
      ...formPersona,
      edad: Number(formPersona.edad),
      id: personas.length + 1
    };

    try {
      const response = await fetch(`${API_URL}/personas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(nuevaPersona)
      });

      if (!response.ok) {
        throw new Error("No se pudo registrar en el backend.");
      }

      const data = await response.json();
      setPersonas([data, ...personas]);
      setModoDemo(false);
      setMensaje("Persona registrada correctamente en la base de datos.");
    } catch (error) {
      console.error(error);
      setPersonas([nuevaPersona, ...personas]);
      setModoDemo(true);
      setMensaje("No se pudo guardar en la base de datos. Registro agregado en modo demostración.");
    }

    setFormPersona({
      nombres: "",
      apellidos: "",
      documento: "",
      edad: "",
      nacionalidad: "",
      situacion: ""
    });
  };

  const cambiarSeguimiento = (e) => {
    setFormSeguimiento({
      ...formSeguimiento,
      [e.target.name]: e.target.value
    });
  };

  const registrarSeguimiento = async (e) => {
    e.preventDefault();

    if (!formSeguimiento.persona_id || !formSeguimiento.observacion) {
      setMensaje("Selecciona una persona y escribe una observación.");
      return;
    }

    const nuevoSeguimiento = {
      ...formSeguimiento,
      persona_id: Number(formSeguimiento.persona_id),
      id: seguimientos.length + 1,
      fecha: new Date().toLocaleString()
    };

    try {
      const response = await fetch(`${API_URL}/seguimientos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(nuevoSeguimiento)
      });

      if (!response.ok) {
        throw new Error("No se pudo registrar el seguimiento en el backend.");
      }

      const data = await response.json();
      setSeguimientos([data, ...seguimientos]);
      setMensaje("Seguimiento registrado correctamente en la base de datos.");
    } catch (error) {
      console.error(error);
      setSeguimientos([nuevoSeguimiento, ...seguimientos]);
      setModoDemo(true);
      setMensaje("No se pudo guardar en la base de datos. Seguimiento agregado en modo demostración.");
    }

    setFormSeguimiento({
      persona_id: "",
      observacion: "",
      estado: "Pendiente"
    });
  };

  if (!usuario) {
    return (
      <div className="login-container">
        <div className="login-card">
          <h1>Sistema de Seguimiento</h1>
          <p className="subtitulo">
            Registro y seguimiento de personas que limpian parabrisas en cruces de alto tráfico.
          </p>

          <form onSubmit={iniciarSesion}>
            <label>Correo</label>
            <input
              type="email"
              value={login.correo}
              onChange={(e) => setLogin({ ...login, correo: e.target.value })}
              placeholder="admin@demo.com"
            />

            <label>Contraseña</label>
            <input
              type="password"
              value={login.password}
              onChange={(e) => setLogin({ ...login, password: e.target.value })}
              placeholder="123456"
            />

            <button type="submit">Iniciar sesión</button>
          </form>

          <div className="credenciales">
            <strong>Usuario demo:</strong> admin@demo.com <br />
            <strong>Contraseña:</strong> 123456
          </div>

          {mensaje && <p className="mensaje">{mensaje}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>MVP Caso 3</h1>
          <p>Sistema web para registro, seguimiento y reporte de personas en situación de riesgo.</p>
        </div>

        <div className="usuario-box">
          <span>{usuario.nombre}</span>
          <button onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </header>

      {modoDemo && (
        <div className="alerta">
          Modo demostración activo: el frontend funciona aunque la base de datos aún no responda.
        </div>
      )}

      {mensaje && <div className="mensaje-general">{mensaje}</div>}

      <main className="contenido">
        <section className="card">
          <h2>Registrar persona</h2>

          <form onSubmit={registrarPersona} className="form-grid">
            <input
              name="nombres"
              value={formPersona.nombres}
              onChange={cambiarPersona}
              placeholder="Nombres"
            />

            <input
              name="apellidos"
              value={formPersona.apellidos}
              onChange={cambiarPersona}
              placeholder="Apellidos"
            />

            <input
              name="documento"
              value={formPersona.documento}
              onChange={cambiarPersona}
              placeholder="Documento"
            />

            <input
              name="edad"
              type="number"
              value={formPersona.edad}
              onChange={cambiarPersona}
              placeholder="Edad"
            />

            <input
              name="nacionalidad"
              value={formPersona.nacionalidad}
              onChange={cambiarPersona}
              placeholder="Nacionalidad"
            />

            <input
              name="situacion"
              value={formPersona.situacion}
              onChange={cambiarPersona}
              placeholder="Situación"
            />

            <button type="submit">Registrar persona</button>
          </form>
        </section>

        <section className="card">
          <h2>Personas registradas</h2>

          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombres</th>
                  <th>Documento</th>
                  <th>Edad</th>
                  <th>Nacionalidad</th>
                  <th>Situación</th>
                </tr>
              </thead>

              <tbody>
                {personas.map((persona) => (
                  <tr key={persona.id}>
                    <td>{persona.id}</td>
                    <td>{persona.nombres} {persona.apellidos}</td>
                    <td>{persona.documento}</td>
                    <td>{persona.edad}</td>
                    <td>{persona.nacionalidad}</td>
                    <td>{persona.situacion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h2>Registrar seguimiento</h2>

          <form onSubmit={registrarSeguimiento} className="form-grid">
            <select
              name="persona_id"
              value={formSeguimiento.persona_id}
              onChange={cambiarSeguimiento}
            >
              <option value="">Seleccionar persona</option>
              {personas.map((persona) => (
                <option key={persona.id} value={persona.id}>
                  {persona.nombres} {persona.apellidos}
                </option>
              ))}
            </select>

            <input
              name="estado"
              value={formSeguimiento.estado}
              onChange={cambiarSeguimiento}
              placeholder="Estado"
            />

            <textarea
              name="observacion"
              value={formSeguimiento.observacion}
              onChange={cambiarSeguimiento}
              placeholder="Observación del seguimiento"
            />

            <button type="submit">Registrar seguimiento</button>
          </form>
        </section>

        <section className="card">
          <h2>Seguimientos registrados</h2>

          {seguimientos.length === 0 ? (
            <p>No hay seguimientos registrados todavía.</p>
          ) : (
            <div className="seguimientos">
              {seguimientos.map((item) => (
                <div className="seguimiento-item" key={item.id}>
                  <strong>Persona ID:</strong> {item.persona_id} <br />
                  <strong>Estado:</strong> {item.estado} <br />
                  <strong>Observación:</strong> {item.observacion} <br />
                  <strong>Fecha:</strong> {item.fecha || "Registrado"}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;