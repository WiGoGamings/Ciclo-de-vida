import { useMemo, useState } from 'react'

function Tarea({ onTeach, onResetTeach }) {
	const [texto, setTexto] = useState('')
	const [tareas, setTareas] = useState([
		{ id: 1, titulo: 'Repasar useEffect', completada: true },
		{ id: 2, titulo: 'Practicar useMemo', completada: false },
	])

	const resumen = useMemo(() => {
		const completadas = tareas.filter((tarea) => tarea.completada).length
		return {
			total: tareas.length,
			completadas,
			pendientes: tareas.length - completadas,
		}
	}, [tareas])

	const agregarTarea = (evento) => {
		evento.preventDefault()
		const titulo = texto.trim()

		if (!titulo) return

		setTareas((listaActual) => [
			...listaActual,
			{
				id: Date.now(),
				titulo,
				completada: false,
			},
		])
		setTexto('')
	}

	const cambiarEstado = (id) => {
		setTareas((listaActual) =>
			listaActual.map((tarea) =>
				tarea.id === id
					? { ...tarea, completada: !tarea.completada }
					: tarea,
			),
		)
	}

	const eliminarTarea = (id) => {
		setTareas((listaActual) => listaActual.filter((tarea) => tarea.id !== id))
	}

	const explicar = (textoExplicacion, codigo) => {
		onTeach?.(textoExplicacion, codigo)
	}

	const limpiar = () => {
		onResetTeach?.()
	}

	return (
		<div className="tareas">
			<h2
				className="dato-interactivo"
				onMouseEnter={() => explicar(
					'Este modulo combina useState para lista y useMemo para el resumen sin recalcule innecesario.',
					"const resumen = useMemo(() => {\n  return { total, completadas, pendientes }\n}, [tareas])",
				)}
				onFocus={() => explicar(
					'Este modulo combina useState para lista y useMemo para el resumen sin recalcule innecesario.',
					"const resumen = useMemo(() => {\n  return { total, completadas, pendientes }\n}, [tareas])",
				)}
				onMouseLeave={limpiar}
				onBlur={limpiar}
				tabIndex={0}
			>
				Mis Tareas
			</h2>
			<form className="fila-formulario" onSubmit={agregarTarea}>
				<input
					type="text"
					value={texto}
					onMouseEnter={() => explicar(
						'Este input controla texto con useState para reflejar cada cambio en tiempo real.',
						"const [texto, setTexto] = useState('')\n\nonChange={(e) => setTexto(e.target.value)}",
					)}
					onFocus={() => explicar(
						'Este input controla texto con useState para reflejar cada cambio en tiempo real.',
						"const [texto, setTexto] = useState('')\n\nonChange={(e) => setTexto(e.target.value)}",
					)}
					onMouseLeave={limpiar}
					onBlur={limpiar}
					onChange={(evento) => setTexto(evento.target.value)}
					placeholder="Agrega una nueva tarea"
				/>
				<button
					type="submit"
					onMouseEnter={() => explicar(
						'Agregar previene el submit nativo y crea una nueva tarea usando el estado previo.',
						"const agregarTarea = (e) => {\n  e.preventDefault()\n  setTareas((listaActual) => [...listaActual, nueva])\n}",
					)}
					onFocus={() => explicar(
						'Agregar previene el submit nativo y crea una nueva tarea usando el estado previo.',
						"const agregarTarea = (e) => {\n  e.preventDefault()\n  setTareas((listaActual) => [...listaActual, nueva])\n}",
					)}
					onMouseLeave={limpiar}
					onBlur={limpiar}
				>
					Agregar
				</button>
			</form>

			<p
				className="resumen-tareas dato-interactivo"
				onMouseEnter={() => explicar(
					'Este resumen se memoriza con useMemo y solo cambia cuando cambia el arreglo tareas.',
					"const resumen = useMemo(() => {\n  const completadas = tareas.filter((t) => t.completada).length\n  return { total: tareas.length, completadas }\n}, [tareas])",
				)}
				onFocus={() => explicar(
					'Este resumen se memoriza con useMemo y solo cambia cuando cambia el arreglo tareas.',
					"const resumen = useMemo(() => {\n  const completadas = tareas.filter((t) => t.completada).length\n  return { total: tareas.length, completadas }\n}, [tareas])",
				)}
				onMouseLeave={limpiar}
				onBlur={limpiar}
				tabIndex={0}
			>
				Total: {resumen.total} | Completadas: {resumen.completadas} | Pendientes: {resumen.pendientes}
			</p>

			<ul className="lista-tareas">
				{tareas.map((tarea) => (
					<li key={tarea.id} className={tarea.completada ? 'completada' : ''}>
						<button
							className="btn-texto"
							onMouseEnter={() => explicar(
								'Tocar una tarea alterna su estado con map y renderiza el nuevo estilo completada.',
								"setTareas((listaActual) =>\n  listaActual.map((t) =>\n    t.id === id ? { ...t, completada: !t.completada } : t\n  )\n)",
							)}
							onFocus={() => explicar(
								'Tocar una tarea alterna su estado con map y renderiza el nuevo estilo completada.',
								"setTareas((listaActual) =>\n  listaActual.map((t) =>\n    t.id === id ? { ...t, completada: !t.completada } : t\n  )\n)",
							)}
							onMouseLeave={limpiar}
							onBlur={limpiar}
							onClick={() => cambiarEstado(tarea.id)}
						>
							{tarea.titulo}
						</button>
						<button
							className="btn-eliminar"
							onMouseEnter={() => explicar(
								'Eliminar usa filter para quitar el elemento y devolver una nueva lista reactiva.',
								"setTareas((listaActual) => listaActual.filter((t) => t.id !== id))",
							)}
							onFocus={() => explicar(
								'Eliminar usa filter para quitar el elemento y devolver una nueva lista reactiva.',
								"setTareas((listaActual) => listaActual.filter((t) => t.id !== id))",
							)}
							onMouseLeave={limpiar}
							onBlur={limpiar}
							onClick={() => eliminarTarea(tarea.id)}
						>
							X
						</button>
					</li>
				))}
			</ul>
		</div>
	)
}

export default Tarea
