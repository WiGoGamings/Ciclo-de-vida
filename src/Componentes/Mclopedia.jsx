function Mclopedia() {
  return (
    <section className="mclopedia">
      <div className="mclopedia-cabecera">
        <p className="mclopedia-tag">Guia de uso</p>
        <h2>Como usar esta app</h2>
        <p>
          Este panel te guia por cada modulo para practicar ciclo de vida, estado, memoizacion y consumo de API.
        </p>
      </div>

      <div className="mclopedia-pasos">
        <article>
          <h3>1) Estado de montaje</h3>
          <p>
            Usa el boton Montar/Desmontar para ver como se ejecuta useEffect al iniciar y limpiar un componente.
          </p>
        </article>
        <article>
          <h3>2) Contador</h3>
          <p>
            Incrementa y disminuye para observar actualizaciones de estado y el log de renderizado en consola.
          </p>
        </article>
        <article>
          <h3>3) Tareas + Personajes</h3>
          <p>
            En Tareas practicas useMemo con resumenes; en Personajes usas API real, carga, error y busqueda.
          </p>
        </article>
      </div>

      <div className="mclopedia-atajos">
        <a href="#montaje">Ir a montaje</a>
        <a href="#contador">Ir a contador</a>
        <a href="#tareas">Ir a tareas</a>
        <a href="#personajes">Ir a personajes</a>
      </div>
    </section>
  )
}

export default Mclopedia
