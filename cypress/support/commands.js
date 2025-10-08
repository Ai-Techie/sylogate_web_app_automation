import SignInPage from '../support/pageObjectModel/sign-inPage';

// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add('login', (userKey = 'validUser') => {
  // load fixtures and perform login via existing POM
  cy.fixture('users').then((users) => {
    const u = users[userKey];
    if (!u) throw new Error(`Fixture user "${userKey}" not found`);
    // visit signin and wait for form (keeps behavior consistent with sign_in.cy.js)

    //Intercept the authentication API call to ensure login is successful
    cy.intercept('POST', '**/auth/login').as('loginRequest');

    //sign in and submit credentials
    cy.visit('/signin');
    cy.get('form').should('be.visible');
    SignInPage.attemptLogin(u.email, u.password);
    // wait for successful navigation (adjust as needed)
    cy.url().should('include', '/estate-selector', { timeout: 20000 });
  });
});