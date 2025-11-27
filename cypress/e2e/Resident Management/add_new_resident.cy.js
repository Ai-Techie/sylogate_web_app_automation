

import SignInPage from '../../support/pageObjectModel/sign-inPage';
import AddResidentPage from '../../support/pageObjectModel/addResidentPage';

const RESIDENTS_LIST_URL = '/dashboard/oversight/residents-list';

describe('Add New Resident', () => {
  beforeEach(() => {
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      if (!user) throw new Error('Fixture users.validUser not found');
      cy.visit('/signin');
      cy.get('form', { timeout: 10000 }).should('be.visible');
      SignInPage.attemptLogin(user.email, user.password);

      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();

      cy.url({ timeout: 30000 }).should('include', '/dashboard');
      //cy.contains(/Residents Management/i, { timeout: 10000 }).scrollIntoView().click({ force: true });
      cy.contains(/Add New Resident/i, { timeout: 10000 }).scrollIntoView().click({ force: true });
      //cy.contains(/Personal Information/i, { timeout: 10000 }).should('be.visible');
    });
  });

  it('should fill the form and add a new resident', () => {
    const ts = Date.now();
    const firstName = `Automation${ts}`;
    const lastName = `Test${ts}`;
    const email = `Autest${ts}@gozade.com`;
    const phone = `705${Math.floor(1000000 + Math.random() * 9000000)}`;

    AddResidentPage.setFirstName(firstName);
    AddResidentPage.setLastName(lastName);
    AddResidentPage.setEmail(email);
    AddResidentPage.setPhone(phone);

    // Street
    AddResidentPage.openAndPickByInputId('react-select-5-input'); // picks first option
    // Wait for house list to load after street selection
    cy.get('#react-select-6-input', { timeout: 10000 }).should('exist');

    // House number
    AddResidentPage.openAndPickByInputId('react-select-6-input');

    // Access Group
    AddResidentPage.openAndPickByInputId('react-select-7-input');

    // Resident Type
    AddResidentPage.openAndPickByInputId('react-select-8-input');

    // emergency number
    AddResidentPage.setEmergencyNumber('07058576590');

    // Submit and assert
    AddResidentPage.clickAddResident();
    cy.contains(/Resident Created Successfully/i, { timeout: 15000 }).should('be.visible');

    cy.visit(RESIDENTS_LIST_URL);
    cy.contains(firstName, { timeout: 15000 }).should('exist');
    cy.contains(lastName).should('exist');
    cy.contains(email).should('exist');
  });
});