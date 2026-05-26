import { useEffect, useState } from 'react'

function Contador({ onTeach, onResetTeach }) {
  const [contador, setContador] = useState(0)

  const explicar = (texto, codigo) => {
    onTeach?.(texto, codigo)
  }

  const limpiar = () => {
    onResetTeach?.()
  }

  useEffect(() => {
    console.log('montaje')
    return () => {
      console.log('desmontaje')
    }
  }, [])

  useEffect(() => {
    console.log('Actualizacion del contador', contador)
  }, [contador])

  return (
    <div>
      <h2
        className="dato-interactivo"
        onMouseEnter={() => explicar(
          'El valor mostrado vive en useState. Cada setContador dispara render con el nuevo dato.',
          "const [contador, setContador] = useState(0)",
        )}
        onFocus={() => explicar(
          'El valor mostrado vive en useState. Cada setContador dispara render con el nuevo dato.',
          "const [contador, setContador] = useState(0)",
        )}
        onMouseLeave={limpiar}
        onBlur={limpiar}
        tabIndex={0}
      >
        Contador: {contador}
      </h2>
      <button
        onMouseEnter={() => explicar(
          'Incrementar usa la forma funcional de setState para calcular el nuevo valor desde el anterior.',
          "setContador((valorActual) => valorActual + 1)",
        )}
        onFocus={() => explicar(
          'Incrementar usa la forma funcional de setState para calcular el nuevo valor desde el anterior.',
          "setContador((valorActual) => valorActual + 1)",
        )}
        onMouseLeave={limpiar}
        onBlur={limpiar}
        onClick={() => setContador((valorActual) => valorActual + 1)}
      >
        Incrementar
      </button>
      <button
        onMouseEnter={() => explicar(
          'Disminuir modifica el mismo estado; luego useEffect dependiente de [contador] registra la actualizacion.',
          "useEffect(() => {\n  console.log('Actualizacion del contador', contador)\n}, [contador])",
        )}
        onFocus={() => explicar(
          'Disminuir modifica el mismo estado; luego useEffect dependiente de [contador] registra la actualizacion.',
          "useEffect(() => {\n  console.log('Actualizacion del contador', contador)\n}, [contador])",
        )}
        onMouseLeave={limpiar}
        onBlur={limpiar}
        onClick={() => setContador((valorActual) => valorActual - 1)}
      >
        Disminuir
      </button>
    </div>
  )
}

export default Contador