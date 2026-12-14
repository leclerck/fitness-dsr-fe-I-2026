describe('Entrenamientos E2E', () => {
  it('muestra el listado con datos seed', () => {
    cy.visit('/')
    cy.contains('h1', 'Mis entrenamientos').should('be.visible')
    cy.contains('Cardio matutino').should('be.visible')
  })

  it('navega al detalle desde una tarjeta', () => {
    cy.visit('/')
    cy.contains('a', 'Cardio matutino').click()
    cy.url().should('include', '/entrenamientos/en-1')
    cy.contains('h1', 'Cardio matutino').should('be.visible')
    cy.contains('Duración: 25 min').should('be.visible')
    cy.contains('Burpees').should('be.visible')
  })

  it('crea un entrenamiento y muestra el detalle', () => {
    const titulo = `E2E rutina ${Date.now()}`

    cy.visit('/')
    cy.contains('a', 'Nuevo entrenamiento').click()
    cy.url().should('include', '/entrenamientos/nuevo')
    cy.contains('h1', 'Nuevo entrenamiento').should('be.visible')

    cy.get('#titulo').type(titulo)
    cy.contains('button', 'Crear entrenamiento').click()

    cy.url().should('match', /\/entrenamientos\/en-/)
    cy.contains('h1', titulo).should('be.visible')
  })

  it('redirige rutas desconocidas al listado', () => {
    cy.visit('/ruta-inexistente')
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`)
    cy.contains('h1', 'Mis entrenamientos').should('be.visible')
  })
})
