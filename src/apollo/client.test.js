import { ApolloClient } from '@apollo/client'
import { apolloClient } from './client.js'

describe('apollo/client', () => {
  test('exporta un ApolloClient configurado', () => {
    expect(apolloClient).toBeInstanceOf(ApolloClient)
    expect(apolloClient.link).toBeDefined()
    expect(apolloClient.cache).toBeDefined()
  })
})
