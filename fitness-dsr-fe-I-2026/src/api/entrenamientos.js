async function handleResponse(response) {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data?.message || 'Ocurrió un error en la solicitud'
    throw new Error(message)
  }
  return data
}

export async function fetchEntrenamientos() {
  const response = await fetch('/api/entrenamientos')
  return handleResponse(response)
}

export async function fetchEjercicios() {
  const response = await fetch('/api/ejercicios')
  return handleResponse(response)
}

export async function createEntrenamiento(payload) {
  const response = await fetch('/api/entrenamientos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(response)
}
