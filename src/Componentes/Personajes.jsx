import { useEffect, useState } from 'react'

const Personajes = ({ onTeach, onResetTeach }) => {
    const [personajes, setPersonajes] = useState([])
    const [busqueda, setBusqueda] = useState('')
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let activo = true

        const obtenerPersonajes = async () => {
            try {
                setCargando(true)
                setError('')

                const termino = busqueda.trim()
                const url = termino
                    ? `https://rickandmortyapi.com/api/character/?name=${encodeURIComponent(termino)}`
                    : 'https://rickandmortyapi.com/api/character'

                const respuesta = await fetch(url)

                if (respuesta.status === 404) {
                    if (activo) setPersonajes([])
                    return
                }

                if (!respuesta.ok) {
                    throw new Error('No se pudo obtener la lista de personajes')
                }

                const datos = await respuesta.json()
                if (activo) setPersonajes(datos.results || [])
            } catch (error) {
                console.error('Error al obtener los personajes:', error)
                if (activo) setError('Ocurrio un error al cargar los personajes')
            } finally {
                if (activo) setCargando(false)
            }
        }

        const temporizador = setTimeout(obtenerPersonajes, 300)

        return () => {
            activo = false
            clearTimeout(temporizador)
        }
    }, [busqueda])

    const explicar = (texto, codigo) => {
        onTeach?.(texto, codigo)
    }

    const limpiar = () => {
        onResetTeach?.()
    }

    return (
        <div className="personajes">
            <h2
                className="dato-interactivo"
                onMouseEnter={() => explicar(
                    'Este modulo usa useEffect para buscar personajes en API cada vez que cambia busqueda.',
                    "useEffect(() => {\n  const url = busqueda ? `/api?name=${busqueda}` : '/api'\n  fetch(url)\n}, [busqueda])",
                )}
                onFocus={() => explicar(
                    'Este modulo usa useEffect para buscar personajes en API cada vez que cambia busqueda.',
                    "useEffect(() => {\n  const url = busqueda ? `/api?name=${busqueda}` : '/api'\n  fetch(url)\n}, [busqueda])",
                )}
                onMouseLeave={limpiar}
                onBlur={limpiar}
                tabIndex={0}
            >
                Mis Personajes
            </h2>

            <input
                type="text"
                value={busqueda}
                onMouseEnter={() => explicar(
                    'El input controla busqueda con useState; ese valor dispara el useEffect de consulta.',
                    "const [busqueda, setBusqueda] = useState('')\n\nonChange={(e) => setBusqueda(e.target.value)}",
                )}
                onFocus={() => explicar(
                    'El input controla busqueda con useState; ese valor dispara el useEffect de consulta.',
                    "const [busqueda, setBusqueda] = useState('')\n\nonChange={(e) => setBusqueda(e.target.value)}",
                )}
                onMouseLeave={limpiar}
                onBlur={limpiar}
                onChange={(evento) => setBusqueda(evento.target.value)}
                placeholder="Buscar por nombre"
                className="entrada-busqueda"
            />

            {cargando && <p>Cargando personajes...</p>}
            {error && <p className="error">{error}</p>}

            {!cargando && !error && (
                <ul className="lista-personajes">
                    {personajes.map((per) => (
                        <li
                            key={per.id}
                            className="dato-interactivo"
                            onMouseEnter={() => explicar(
                                'Cada personaje se pinta con map; React reutiliza nodos gracias a key estable por id.',
                                "{personajes.map((per) => (\n  <li key={per.id}>{per.name}</li>\n))}",
                            )}
                            onFocus={() => explicar(
                                'Cada personaje se pinta con map; React reutiliza nodos gracias a key estable por id.',
                                "{personajes.map((per) => (\n  <li key={per.id}>{per.name}</li>\n))}",
                            )}
                            onMouseLeave={limpiar}
                            onBlur={limpiar}
                            tabIndex={0}
                        >
                            <div className="personaje-info">
                                <img src={per.image} alt={per.name} loading="lazy" />
                                <div>
                                    <span>{per.name}</span>
                                    <small>{per.species}</small>
                                </div>
                            </div>
                            <strong>{per.status}</strong>
                        </li>
                    ))}
                    {personajes.length === 0 && (
                        <li className="sin-resultados">No se encontraron personajes con ese nombre.</li>
                    )}
                </ul>
            )}
        </div>
    )
}

export default Personajes
