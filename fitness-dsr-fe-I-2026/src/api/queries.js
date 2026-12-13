import { gql } from '@apollo/client'

export const ENTRENAMIENTO_QUERY = gql`
  query GetEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      titulo
      duracion
      categoria
      caloriasQuemadas
      ejercicios {
        id
        nombre
        caloriasPorRep
        repeticiones
        calorias
      }
    }
  }
`
