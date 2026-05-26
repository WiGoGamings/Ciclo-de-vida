import { useEffect, useMemo, useRef, useState } from 'react'

const PLANETAS = ['Aldebaran', 'Orion', 'Kepler-22b', 'Titan', 'Europa']
const STORAGE_KEY = 'bitacora-exploracion-v1'

function Planeta({ nombre }) {
  useEffect(() => {
    console.log(`El planeta ${nombre} ha aparecido`)

    return () => {
      console.log(`El planeta ${nombre} ha desaparecido`)
    }
  }, [nombre])

  return <li className="planeta-item">{nombre}</li>
}

function SegundaFase({ onTeachStart, onTeachEnd }) {
  const crearLeccionFase2 = (texto, codigo) => {
    let antes = 'Antes de la accion, la nave conserva su estado actual y React muestra ese snapshot en pantalla.'
    let resultado = 'Despues de ejecutar, React procesa los cambios y vuelve a renderizar lo necesario.'

    if (codigo.includes('useEffect')) {
      antes = 'Antes del efecto, React termina el render actual y prepara la ejecucion segun dependencias.'
      resultado = 'El efecto ejecuta su logica secundaria; si hay cleanup, se aplica al desmontar o cambiar dependencias.'
    }

    if (codigo.includes('useMemo')) {
      antes = 'Antes del calculo memoizado, React compara dependencias del estado actual.'
      resultado = 'Si las dependencias no cambian, React reutiliza el valor memoizado sin recalcular.'
    }

    if (codigo.includes('set')) {
      antes = 'Antes del click, el estado conserva el valor previo de la mision o de la bitacora.'
      resultado = 'El setState agenda un nuevo render y la UI refleja el nuevo dato o lista actualizada.'
    }

    return { texto, codigo, antes, resultado }
  }

  const CLASE_BASE = {
    ...crearLeccionFase2(
      'Pasa el cursor por cada dato o accion para ver la explicacion de hooks en modo clase.',
      "useEffect(() => {\n  // montaje, actualizacion y limpieza\n}, [dependencias])",
    ),
  }

  const [distancia, setDistancia] = useState(0)
  const [combustible, setCombustible] = useState(100)
  const [estadoNave, setEstadoNave] = useState('En orbita')
  const [planetasVisitados, setPlanetasVisitados] = useState([])
  const [indicePlaneta, setIndicePlaneta] = useState(0)
  const [panelActivo, setPanelActivo] = useState(true)

  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [imagen, setImagen] = useState('')
  const [editandoId, setEditandoId] = useState(null)
  const inputImagenRef = useRef(null)

  const [bitacora, setBitacora] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY)
      return guardado ? JSON.parse(guardado) : []
    } catch (error) {
      console.error('No se pudo leer localStorage:', error)
      return []
    }
  })

  const [explicacionActiva, setExplicacionActiva] = useState(CLASE_BASE)
  const [mostrarSidebarFase2, setMostrarSidebarFase2] = useState(false)

  // Actualiza el texto didactico mostrado en el panel "Clase en vivo".
  const mostrarExplicacion = (texto, codigo) => {
    setExplicacionActiva(crearLeccionFase2(texto, codigo))
    setMostrarSidebarFase2(true)
    onTeachStart?.()
  }

  const reiniciarExplicacion = () => {
    setExplicacionActiva(CLASE_BASE)
    setMostrarSidebarFase2(false)
    onTeachEnd?.()
  }

  // Simula el avance del viaje y limpia el intervalo cuando se pausa/desmonta.
  useEffect(() => {
    if (!panelActivo) return undefined

    console.log('El panel de control esta listo')

    const intervalo = setInterval(() => {
      setDistancia((actual) => actual + 12)
      setCombustible((actual) => Math.max(actual - 2, 0))
    }, 1000)

    return () => {
      clearInterval(intervalo)
      console.log('El panel de control se ha apagado')
    }
  }, [panelActivo])

  useEffect(() => {
    console.log('Combustible actualizado')

    if (combustible === 0) {
      setEstadoNave('Sin combustible')
    }
  }, [combustible])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bitacora))
    } catch (error) {
      console.error('No se pudo guardar bitacora:', error)
    }
  }, [bitacora])

  // Memoiza el mensaje para recalcular solo cuando cambia el estado de la nave.
  const mensajeEstado = useMemo(() => {
    if (estadoNave === 'Sin combustible') {
      return 'Estado critico: recarga requerida para continuar.'
    }

    if (estadoNave === 'Aterrizando') {
      return 'Descenso en curso. Preparando bitacora de exploracion.'
    }

    if (estadoNave.startsWith('Explorando')) {
      return `Mision activa. ${estadoNave}.`
    }

    return 'Nave estable en orbita.'
  }, [estadoNave])

  const aterrizar = () => {
    if (combustible <= 0) return

    const planetaSiguiente = PLANETAS[indicePlaneta % PLANETAS.length]

    setEstadoNave('Aterrizando')
    setIndicePlaneta((actual) => actual + 1)

    setPlanetasVisitados((actuales) =>
      actuales.includes(planetaSiguiente)
        ? actuales
        : [...actuales, planetaSiguiente],
    )

    setTimeout(() => {
      setEstadoNave(`Explorando ${planetaSiguiente}`)
    }, 500)
  }

  const retomarOrbita = () => {
    if (combustible <= 0) return
    setEstadoNave('En orbita')
  }

  const limpiarFormulario = () => {
    setNombre('')
    setDescripcion('')
    setImagen('')
    setEditandoId(null)

    if (inputImagenRef.current) {
      inputImagenRef.current.value = ''
    }
  }

  const manejarImagen = (evento) => {
    const archivo = evento.target.files?.[0]
    if (!archivo) {
      setImagen('')
      return
    }

    const lector = new FileReader()
    lector.onload = () => {
      setImagen(String(lector.result || ''))
    }
    lector.readAsDataURL(archivo)
  }

  const guardarRegistro = (evento) => {
    evento.preventDefault()

    const nombreLimpio = nombre.trim()
    const descripcionLimpia = descripcion.trim()

    if (!nombreLimpio || !descripcionLimpia) return

    if (editandoId) {
      setBitacora((actual) =>
        actual.map((registro) =>
          registro.id === editandoId
            ? {
                ...registro,
                nombre: nombreLimpio,
                descripcion: descripcionLimpia,
                imagen,
              }
            : registro,
        ),
      )
    } else {
      setBitacora((actual) => [
        {
          id: Date.now(),
          nombre: nombreLimpio,
          descripcion: descripcionLimpia,
          imagen,
        },
        ...actual,
      ])
    }

    limpiarFormulario()
  }

  const editarRegistro = (registro) => {
    setNombre(registro.nombre)
    setDescripcion(registro.descripcion)
    setImagen(registro.imagen || '')
    setEditandoId(registro.id)
  }

  const eliminarRegistro = (id) => {
    setBitacora((actual) => actual.filter((registro) => registro.id !== id))

    if (editandoId === id) {
      limpiarFormulario()
    }
  }

  return (
    <section className="capitulo-dos panel" id="capitulo-dos">
      <aside className={`sidebar-fase2 ${mostrarSidebarFase2 ? 'visible' : ''}`} aria-live="polite">
        <h4>Info Fase 2</h4>
        <p className="etiqueta-leccion">Antes de ejecutar</p>
        <p>{explicacionActiva.antes}</p>
        <p className="etiqueta-leccion">Que hace este codigo</p>
        <p>{explicacionActiva.texto}</p>
        <pre>
          <code>{explicacionActiva.codigo}</code>
        </pre>
        <p className="etiqueta-leccion">Resultado esperado</p>
        <p>{explicacionActiva.resultado}</p>
      </aside>

      <header className="capitulo-header">
        <p className="capitulo-tag">Segunda fase</p>
        <h2>Capitulo 2: Exploracion guiada</h2>
        <p>
          Eres un explorador espacial con un panel de control que muestra distancia, combustible, estado de la nave y planetas visitados.
        </p>
      </header>

      <div className="capitulo-guia">
        <article>
          <h3>Guia rapida</h3>
          <p>Activa el panel, observa distancia y combustible, luego presiona Aterrizar para registrar un planeta visitado.</p>
        </article>
        <article>
          <h3>Practica hooks</h3>
          <p>useEffect controla montaje/actualizacion/desmontaje. useMemo calcula el mensaje de estado sin recalculos innecesarios.</p>
        </article>
        <article>
          <h3>Bitacora</h3>
          <p>Guarda notas por planeta con imagen opcional. El contenido queda persistido en localStorage.</p>
        </article>
      </div>

      <div className="capitulo-rejilla">
        <article className="capitulo-card">
          <h3>Panel de control espacial</h3>
          <p
            className="estado-resumen dato-interactivo"
            onMouseEnter={() => mostrarExplicacion(
              'useMemo calcula este mensaje usando estadoNave y evita recalculos en cada render.',
              "const mensajeEstado = useMemo(() => {\n  return `Estado: ${estadoNave}`\n}, [estadoNave])",
            )}
            onFocus={() => mostrarExplicacion(
              'useMemo calcula este mensaje usando estadoNave y evita recalculos en cada render.',
              "const mensajeEstado = useMemo(() => {\n  return `Estado: ${estadoNave}`\n}, [estadoNave])",
            )}
            onMouseLeave={reiniciarExplicacion}
            onBlur={reiniciarExplicacion}
            tabIndex={0}
          >
            {mensajeEstado}
          </p>

          <div className="metricas">
            <p
              className="dato-interactivo"
              onMouseEnter={() => mostrarExplicacion(
                'Distancia sube por useEffect: al montar, inicia un intervalo que usa setDistancia cada segundo.',
                "useEffect(() => {\n  const id = setInterval(() => {\n    setDistancia((d) => d + 12)\n  }, 1000)\n\n  return () => clearInterval(id)\n}, [panelActivo])",
              )}
              onFocus={() => mostrarExplicacion(
                'Distancia sube por useEffect: al montar, inicia un intervalo que usa setDistancia cada segundo.',
                "useEffect(() => {\n  const id = setInterval(() => {\n    setDistancia((d) => d + 12)\n  }, 1000)\n\n  return () => clearInterval(id)\n}, [panelActivo])",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              tabIndex={0}
            >
              Distancia: {distancia} km
            </p>
            <p
              className="dato-interactivo"
              onMouseEnter={() => mostrarExplicacion(
                'Combustible cambia en el mismo useEffect del intervalo y activa otro useEffect dependiente de [combustible].',
                "useEffect(() => {\n  console.log('Combustible actualizado')\n\n  if (combustible === 0) {\n    setEstadoNave('Sin combustible')\n  }\n}, [combustible])",
              )}
              onFocus={() => mostrarExplicacion(
                'Combustible cambia en el mismo useEffect del intervalo y activa otro useEffect dependiente de [combustible].',
                "useEffect(() => {\n  console.log('Combustible actualizado')\n\n  if (combustible === 0) {\n    setEstadoNave('Sin combustible')\n  }\n}, [combustible])",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              tabIndex={0}
            >
              Combustible: {combustible}%
            </p>
            <p
              className="dato-interactivo"
              onMouseEnter={() => mostrarExplicacion(
                'Estado de la nave vive en useState. Cambia con botones y con efectos cuando el combustible llega a 0.',
                "const [estadoNave, setEstadoNave] = useState('En orbita')\n\nsetEstadoNave('Aterrizando')",
              )}
              onFocus={() => mostrarExplicacion(
                'Estado de la nave vive en useState. Cambia con botones y con efectos cuando el combustible llega a 0.',
                "const [estadoNave, setEstadoNave] = useState('En orbita')\n\nsetEstadoNave('Aterrizando')",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              tabIndex={0}
            >
              Estado: {estadoNave}
            </p>
          </div>

          <div className="acciones-panel">
            <button
              onMouseEnter={() => mostrarExplicacion(
                'Este boton desmonta o monta la simulacion. Al desmontar, useEffect limpia el intervalo (cleanup).',
                "setPanelActivo((actual) => !actual)\n\n// cleanup de useEffect\nreturn () => clearInterval(intervalo)",
              )}
              onFocus={() => mostrarExplicacion(
                'Este boton desmonta o monta la simulacion. Al desmontar, useEffect limpia el intervalo (cleanup).',
                "setPanelActivo((actual) => !actual)\n\n// cleanup de useEffect\nreturn () => clearInterval(intervalo)",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              onClick={() => setPanelActivo((actual) => !actual)}
            >
              {panelActivo ? 'Pausar simulacion' : 'Reanudar simulacion'}
            </button>
            <button
              onMouseEnter={() => mostrarExplicacion(
                'Aterrizar actualiza useState: cambia estadoNave y agrega un planeta visitado para renderizar el componente Planeta.',
                "setEstadoNave('Aterrizando')\nsetPlanetasVisitados((arr) => [...arr, planetaSiguiente])",
              )}
              onFocus={() => mostrarExplicacion(
                'Aterrizar actualiza useState: cambia estadoNave y agrega un planeta visitado para renderizar el componente Planeta.',
                "setEstadoNave('Aterrizando')\nsetPlanetasVisitados((arr) => [...arr, planetaSiguiente])",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              onClick={aterrizar}
            >
              Aterrizar
            </button>
            <button
              onMouseEnter={() => mostrarExplicacion(
                'Retomar orbita vuelve a cambiar estadoNave. Esto provoca render y un nuevo resultado de useMemo.',
                "const retomarOrbita = () => {\n  setEstadoNave('En orbita')\n}",
              )}
              onFocus={() => mostrarExplicacion(
                'Retomar orbita vuelve a cambiar estadoNave. Esto provoca render y un nuevo resultado de useMemo.',
                "const retomarOrbita = () => {\n  setEstadoNave('En orbita')\n}",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              onClick={retomarOrbita}
            >
              Retomar orbita
            </button>
          </div>

          <h4>Planetas visitados</h4>
          <ul className="lista-planetas">
            {planetasVisitados.length === 0 && <li className="vacio">Aun no hay planetas visitados.</li>}
            {planetasVisitados.map((planeta) => (
              <Planeta key={planeta} nombre={planeta} />
            ))}
          </ul>
        </article>

        <article className="capitulo-card">
          <h3
            className="dato-interactivo"
            onMouseEnter={() => mostrarExplicacion(
              'La bitacora usa useState para formulario/lista y useEffect para persistir en localStorage cuando cambia.',
              "const [bitacora, setBitacora] = useState([])\n\nuseEffect(() => {\n  localStorage.setItem(STORAGE_KEY, JSON.stringify(bitacora))\n}, [bitacora])",
            )}
            onFocus={() => mostrarExplicacion(
              'La bitacora usa useState para formulario/lista y useEffect para persistir en localStorage cuando cambia.',
              "const [bitacora, setBitacora] = useState([])\n\nuseEffect(() => {\n  localStorage.setItem(STORAGE_KEY, JSON.stringify(bitacora))\n}, [bitacora])",
            )}
            onMouseLeave={reiniciarExplicacion}
            onBlur={reiniciarExplicacion}
            tabIndex={0}
          >
            Bitacora de exploracion
          </h3>

          <form className="form-bitacora" onSubmit={guardarRegistro}>
            <input
              type="text"
              placeholder="Nombre del planeta"
              value={nombre}
              onMouseEnter={() => mostrarExplicacion(
                'Este campo se enlaza con useState para mantener el valor del nombre en tiempo real.',
                "const [nombre, setNombre] = useState('')\n\n<input value={nombre} onChange={(e) => setNombre(e.target.value)} />",
              )}
              onFocus={() => mostrarExplicacion(
                'Este campo se enlaza con useState para mantener el valor del nombre en tiempo real.',
                "const [nombre, setNombre] = useState('')\n\n<input value={nombre} onChange={(e) => setNombre(e.target.value)} />",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              onChange={(evento) => setNombre(evento.target.value)}
              required
            />
            <textarea
              placeholder="Descripcion de la exploracion"
              value={descripcion}
              onMouseEnter={() => mostrarExplicacion(
                'La descripcion tambien vive en useState para poder editar y guardar registros de forma reactiva.',
                "const [descripcion, setDescripcion] = useState('')\n\n<textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />",
              )}
              onFocus={() => mostrarExplicacion(
                'La descripcion tambien vive en useState para poder editar y guardar registros de forma reactiva.',
                "const [descripcion, setDescripcion] = useState('')\n\n<textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              onChange={(evento) => setDescripcion(evento.target.value)}
              required
            />
            <input
              type="file"
              accept="image/*"
              ref={inputImagenRef}
              onMouseEnter={() => mostrarExplicacion(
                'La imagen se transforma a base64 con FileReader y se guarda en el estado para mostrar vista previa/listado.',
                "const lector = new FileReader()\nlector.onload = () => setImagen(String(lector.result || ''))\nlector.readAsDataURL(archivo)",
              )}
              onFocus={() => mostrarExplicacion(
                'La imagen se transforma a base64 con FileReader y se guarda en el estado para mostrar vista previa/listado.',
                "const lector = new FileReader()\nlector.onload = () => setImagen(String(lector.result || ''))\nlector.readAsDataURL(archivo)",
              )}
              onMouseLeave={reiniciarExplicacion}
              onBlur={reiniciarExplicacion}
              onChange={manejarImagen}
            />
            <div className="acciones-formulario">
              <button
                type="submit"
                onMouseEnter={() => mostrarExplicacion(
                  'Guardar/Actualizar usa una sola funcion: si existe editandoId actualiza, si no, crea un nuevo registro.',
                  "if (editandoId) {\n  setBitacora((arr) => arr.map((r) => r.id === editandoId ? actualizado : r))\n} else {\n  setBitacora((arr) => [nuevo, ...arr])\n}",
                )}
                onFocus={() => mostrarExplicacion(
                  'Guardar/Actualizar usa una sola funcion: si existe editandoId actualiza, si no, crea un nuevo registro.',
                  "if (editandoId) {\n  setBitacora((arr) => arr.map((r) => r.id === editandoId ? actualizado : r))\n} else {\n  setBitacora((arr) => [nuevo, ...arr])\n}",
                )}
                onMouseLeave={reiniciarExplicacion}
                onBlur={reiniciarExplicacion}
              >
                {editandoId ? 'Actualizar registro' : 'Guardar registro'}
              </button>
              <button
                type="button"
                onMouseEnter={() => mostrarExplicacion(
                  'Limpiar reinicia los estados del formulario y restaura el input de archivo con useRef.',
                  "setNombre('')\nsetDescripcion('')\nsetImagen('')\nif (inputImagenRef.current) inputImagenRef.current.value = ''",
                )}
                onFocus={() => mostrarExplicacion(
                  'Limpiar reinicia los estados del formulario y restaura el input de archivo con useRef.',
                  "setNombre('')\nsetDescripcion('')\nsetImagen('')\nif (inputImagenRef.current) inputImagenRef.current.value = ''",
                )}
                onMouseLeave={reiniciarExplicacion}
                onBlur={reiniciarExplicacion}
                onClick={limpiarFormulario}
              >
                Limpiar
              </button>
            </div>
          </form>

          <ul className="lista-bitacora">
            {bitacora.length === 0 && <li className="vacio">No hay registros en la bitacora.</li>}
            {bitacora.map((registro) => (
              <li
                key={registro.id}
                className="dato-interactivo"
                onMouseEnter={() => mostrarExplicacion(
                  'Cada registro renderiza desde map usando key unica por id para mantener consistencia de React.',
                  "{bitacora.map((registro) => (\n  <li key={registro.id}>{registro.nombre}</li>\n))}",
                )}
                onFocus={() => mostrarExplicacion(
                  'Cada registro renderiza desde map usando key unica por id para mantener consistencia de React.',
                  "{bitacora.map((registro) => (\n  <li key={registro.id}>{registro.nombre}</li>\n))}",
                )}
                onMouseLeave={reiniciarExplicacion}
                onBlur={reiniciarExplicacion}
                tabIndex={0}
              >
                <div>
                  <strong>{registro.nombre}</strong>
                  <p>{registro.descripcion}</p>
                </div>
                {registro.imagen && <img src={registro.imagen} alt={registro.nombre} loading="lazy" />}
                <div className="acciones-item">
                  <button
                    onMouseEnter={() => mostrarExplicacion(
                      'Editar carga el registro en el formulario para modificarlo usando el id como referencia.',
                      "setNombre(registro.nombre)\nsetDescripcion(registro.descripcion)\nsetEditandoId(registro.id)",
                    )}
                    onFocus={() => mostrarExplicacion(
                      'Editar carga el registro en el formulario para modificarlo usando el id como referencia.',
                      "setNombre(registro.nombre)\nsetDescripcion(registro.descripcion)\nsetEditandoId(registro.id)",
                    )}
                    onMouseLeave={reiniciarExplicacion}
                    onBlur={reiniciarExplicacion}
                    onClick={() => editarRegistro(registro)}
                  >
                    Editar
                  </button>
                  <button
                    onMouseEnter={() => mostrarExplicacion(
                      'Eliminar quita el registro con filter y actualiza localStorage por efecto secundario.',
                      "setBitacora((arr) => arr.filter((registro) => registro.id !== id))",
                    )}
                    onFocus={() => mostrarExplicacion(
                      'Eliminar quita el registro con filter y actualiza localStorage por efecto secundario.',
                      "setBitacora((arr) => arr.filter((registro) => registro.id !== id))",
                    )}
                    onMouseLeave={reiniciarExplicacion}
                    onBlur={reiniciarExplicacion}
                    onClick={() => eliminarRegistro(registro.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}

export default SegundaFase
