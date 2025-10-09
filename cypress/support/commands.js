import SignInPage from '../support/pageObjectModel/sign-inPage';

Cypress.Commands.add('login', (userKey = 'validUser') => {
  // load fixtures and perform login via existing POM
  cy.fixture('users').then((users) => {
    const u = users[userKey];
    if (!u) throw new Error(`Fixture user "${userKey}" not found`);
    // visit signin and wait for form

    //Intercept the authentication API call to ensure login is successful
    cy.intercept('POST', '**/auth/login').as('loginRequest');

    //sign in and submit credentials
    cy.visit('/signin');
    cy.get('form').should('be.visible');
    SignInPage.attemptLogin(u.email, u.password);
    // wait for successful navigation
    cy.url().should('include', '/estate-selector', { timeout: 20000 });
  });
});
