import { useEffect } from 'react'

function CambiarApariencias({ onMount, onUnmount }) {
	useEffect(() => {
		onMount()

		return () => {
			onUnmount()
		}
	}, [onMount, onUnmount])

	return null
}

export default CambiarApariencias
