import { useCallback, useState } from 'react'
import './App.css'
import CambiarApariencias from './Componentes/Cambiar-Apariencias'
import Contador from './Componentes/Contador'
import Mclopedia from './Componentes/Mclopedia'
import Personajes from './Componentes/Personajes'
import SegundaFase from './Componentes/SegundaFase'
import Tarea from './Componentes/Tarea'

const App = () => {
  const crearLeccionFase1 = (texto, codigo) => {
    let antes = 'Antes de la accion, React ya tiene el ultimo render en pantalla con su estado actual.'
    let resultado = 'Al ejecutar el codigo, React recalcula lo necesario y actualiza la interfaz.'

    if (codigo.includes('useEffect')) {
      antes = 'Antes de correr este efecto, React termina el render actual y luego evalua dependencias.'
      resultado = 'Si las dependencias cambian, el efecto se ejecuta y puede disparar cambios secundarios.'
    }

    if (codigo.includes('useMemo')) {
      antes = 'Antes de esta parte, React compara dependencias para saber si reutiliza el valor memoizado.'
      resultado = 'Si no cambian dependencias, React reutiliza el calculo anterior y evita trabajo extra.'
    }

    if (codigo.includes('set') || texto.includes('useState')) {
      antes = 'Antes del click, el estado mantiene su valor previo y la UI refleja ese snapshot.'
      resultado = 'El setState agenda un nuevo render y la pantalla muestra el nuevo estado.'
    }

    return { texto, codigo, antes, resultado }
  }

  const CLASE_FASE_1_BASE = crearLeccionFase1(
    'Pasa el cursor por Fase 1 para ver explicaciones de useEffect, useState y useMemo.',
    "const [valor, setValor] = useState(0)\n\nuseEffect(() => {\n  // efecto\n}, [valor])",
  )

  const [mostrarApariencia, setMostrarApariencia] = useState(true)
  const [mensajeCicloVida, setMensajeCicloVida] = useState('Esperando cambios de montaje...')
  const [claseFase1, setClaseFase1] = useState(CLASE_FASE_1_BASE)
  const [mostrarSidebarFase1, setMostrarSidebarFase1] = useState(false)
  const [fase2Activa, setFase2Activa] = useState(false)

  const activarClaseFase1 = useCallback((texto, codigo) => {
    setClaseFase1(crearLeccionFase1(texto, codigo))
    if (fase2Activa) return
    setMostrarSidebarFase1(true)
  }, [fase2Activa])

  const resetClaseFase1 = useCallback(() => {
    setClaseFase1(CLASE_FASE_1_BASE)
    setMostrarSidebarFase1(false)
  }, [])

  const activarFase2 = useCallback(() => {
    setFase2Activa(true)
    setMostrarSidebarFase1(false)
  }, [])

  const desactivarFase2 = useCallback(() => {
    setFase2Activa(false)
  }, [])

  const manejarMontaje = useCallback(() => {
    setMensajeCicloVida('Componente de apariencias montado')
  }, [])

  const manejarDesmontaje = useCallback(() => {
    setMensajeCicloVida('Componente de apariencias desmontado')
  }, [])

  return (
    <main className="app-contenedor">
      <aside className={`sidebar-fase1 ${mostrarSidebarFase1 && !fase2Activa ? 'visible' : ''}`} aria-live="polite">
        <h4>Info Fase 1</h4>
        <p className="etiqueta-leccion">Antes de ejecutar</p>
        <p>{claseFase1.antes}</p>
        <p className="etiqueta-leccion">Que hace este codigo</p>
        <p>{claseFase1.texto}</p>
        <pre>
          <code>{claseFase1.codigo}</code>
        </pre>
        <p className="etiqueta-leccion">Resultado esperado</p>
        <p>{claseFase1.resultado}</p>
      </aside>

      <header className="encabezado">
        <h1>Ciclo de vida en React</h1>
        <Mclopedia />
        <p>
          Integracion de useEffect y useMemo con componentes conectados.
        </p>
      </header>

      <section className="panel" id="montaje">
        <div className="panel-titulo">
          <h2
            className="dato-interactivo"
            onMouseEnter={() => activarClaseFase1(
              'Este bloque muestra montaje y desmontaje. useEffect en CambiarApariencias se ejecuta al montarse y se limpia al desmontarse.',
              "useEffect(() => {\n  onMount()\n  return () => onUnmount()\n}, [onMount, onUnmount])",
            )}
            onFocus={() => activarClaseFase1(
              'Este bloque muestra montaje y desmontaje. useEffect en CambiarApariencias se ejecuta al montarse y se limpia al desmontarse.',
              "useEffect(() => {\n  onMount()\n  return () => onUnmount()\n}, [onMount, onUnmount])",
            )}
            onMouseLeave={resetClaseFase1}
            onBlur={resetClaseFase1}
            tabIndex={0}
          >
            Estado de montaje
          </h2>
          <button
            onMouseEnter={() => activarClaseFase1(
              'Este boton cambia mostrarApariencia con useState, montando o desmontando el componente de prueba.',
              "const [mostrar, setMostrar] = useState(true)\n\nsetMostrar((valorActual) => !valorActual)",
            )}
            onFocus={() => activarClaseFase1(
              'Este boton cambia mostrarApariencia con useState, montando o desmontando el componente de prueba.',
              "const [mostrar, setMostrar] = useState(true)\n\nsetMostrar((valorActual) => !valorActual)",
            )}
            onMouseLeave={resetClaseFase1}
            onBlur={resetClaseFase1}
            onClick={() => setMostrarApariencia((valorActual) => !valorActual)}
          >
            {mostrarApariencia ? 'Desmontar' : 'Montar'} apariencias
          </button>
        </div>
        <p
          className="mensaje-ciclo dato-interactivo"
          onMouseEnter={() => activarClaseFase1(
            'Este mensaje cambia porque onMount y onUnmount actualizan estado desde App.',
            "const manejarMontaje = () => setMensajeCicloVida('Componente montado')\nconst manejarDesmontaje = () => setMensajeCicloVida('Componente desmontado')",
          )}
          onFocus={() => activarClaseFase1(
            'Este mensaje cambia porque onMount y onUnmount actualizan estado desde App.',
            "const manejarMontaje = () => setMensajeCicloVida('Componente montado')\nconst manejarDesmontaje = () => setMensajeCicloVida('Componente desmontado')",
          )}
          onMouseLeave={resetClaseFase1}
          onBlur={resetClaseFase1}
          tabIndex={0}
        >
          {mensajeCicloVida}
        </p>
        {mostrarApariencia && (
          <CambiarApariencias onMount={manejarMontaje} onUnmount={manejarDesmontaje} />
        )}
      </section>

      <section className="rejilla">
        <article className="panel" id="contador">
          <Contador onTeach={activarClaseFase1} onResetTeach={resetClaseFase1} />
        </article>

        <article className="panel" id="tareas">
          <Tarea onTeach={activarClaseFase1} onResetTeach={resetClaseFase1} />
        </article>
      </section>

      <section className="panel" id="personajes">
        <Personajes onTeach={activarClaseFase1} onResetTeach={resetClaseFase1} />
      </section>

      <SegundaFase onTeachStart={activarFase2} onTeachEnd={desactivarFase2} />
    </main>
  )
}

export default App

