//cypress/e2e/auth/sign_in.cy.js
//import Sign_inPage from '../../support/pageObjectModel/sign-inPage';
import SignInPage from '../../support/pageObjectModel/sign-inPage';
import EstateSelection from '../../support/pageObjectModel/EstateSelection';

describe('User Signin and Estate Selection Flow', () => {
  // Load the fixture data once before all tests in this block
  beforeEach(() => {
    cy.fixture('users').as('usersData');
    cy.visit('/signin');

    cy.get('input[data-id="email-input"]', {timeout: 10000}).should('be.visible'); // Wait for the email input
    cy.get('input[data-id="password-input"]', {timeout: 10000}).should('be.visible'); // Wait for the password input
    //cy.get('form').should('be.visible'); // Wait for the form
  });

  it('TC001: should not allow a user to sign in with invalid username and an invalid password', () => {
    cy.get('@usersData').then((userData) => {
      SignInPage.attemptLogin(userData.invalidPasswordUser.email, userData.invalidPasswordUser.password);
      // Assert that the correct error message is visible
      cy.contains('Invalid email or password').should('be.visible');
    });
  });

  it('TC002: should not allow a user to sign in with valid username and an invalid password', () => {
    cy.get('@usersData').then((userData) => {
      SignInPage.attemptLogin(userData.validUser.email, userData.invalidPasswordUser.password);
      // Assert that the correct error message is visible
      cy.contains('Invalid email or password').should('be.visible', { timeout: 400000 });
    });
  });

    it('TC003: should not allow a user to sign in with invalid username and a valid password', () => {
    cy.get('@usersData').then((userData) => {
      SignInPage.attemptLogin(userData.invalidPasswordUser.email, userData.validUser.password);
      // Assert that the correct error message is visible
      cy.contains('Invalid email or password').should('be.visible', { timeout: 400000 });
    });
  });

  it('TC004: Should allow a user to sign in with valid credentials', () => {
    cy.get('@usersData').then((userData) => {
      // Attempt to sign in with valid credentials
      SignInPage.attemptLogin(userData.validUser.email, userData.validUser.password);
    });

    //check if the estate selector page is displayed
    cy.contains('h3', 'Estates', { timeout: 40000 }).should('be.visible');

    // Check if the URL includes '/estate-selector' after login
    cy.url().should('include', '/estate-selector', { timeout: 400000 }); // Wait up to 40 seconds for the URL to change
  });
  

  it('TC005: Should sign in and select "Gozade Estates"', () => {
    cy.get('@usersData').then((userData) => {
      SignInPage.attemptLogin(userData.validUser.email, userData.validUser.password);
    });
    cy.url().should('include', '/estate-selector', { timeout: 400000 });

    // using name and value attribute to select the radio button
    cy.get('input[name="estateId"][value="66919b1ced46d70cb74de003"]')
      .check()
      .should('be.checked', { timeout: 400000 });
    EstateSelection.clickContinue();
    // Add assertion for navigation or success message if needed
  });

   it('TC006: Should sign in and select "Madam Dorcas Foyeke"', () => {
    cy.get('@usersData').then((userData) => {
      SignInPage.attemptLogin(userData.validUser.email, userData.validUser.password);
    });
    cy.url().should('include', '/estate-selector', { timeout: 400000 });

    // using name and value attribute to select the radio button
    cy.get('input[name="estateId"][value="6682e4654af6bb216987e872"]')
      .check()
      .should('be.checked', { timeout: 400000 });
    EstateSelection.clickContinue();
    // Add assertion for navigation or success message if needed
  });

   it('TC007: Should sign in and select "Ngozi Estate"', () => {
    cy.get('@usersData').then((userData) => {
      SignInPage.attemptLogin(userData.validUser.email, userData.validUser.password);
    });
    cy.url().should('include', '/estate-selector', { timeout: 400000 });

    // using name and value attribute to select the radio button
    cy.get('input[name="estateId"][value="684cab5f6742002a6621439e"]')
      .check()
      .should('be.checked', { timeout: 400000 });
    EstateSelection.clickContinue();
    // Add assertion for navigation or success message if needed
  });
});
