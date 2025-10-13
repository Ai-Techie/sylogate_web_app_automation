import AccessPointsPage from '../../support/pageObjectModel/accessPointPage';
import SignInPage from '../../support/pageObjectModel/sign-inPage';

describe('Access Points Management', () => {
  beforeEach(() => {
        cy.fixture('users').then((users) => {
          const user = users.validUser;
          if (!user) throw new Error('validUser not found in users fixture');
    
          // Visit sign-in page
          cy.visit('/signin');
          cy.get('form').should('be.visible');
    
          SignInPage.attemptLogin(user.email, user.password);
    
          // wait for estate selector and choose first estate, then continue
          cy.url({ timeout: 20000 }).should('include', '/estate-selector');
          cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
          cy.contains('button', /continue/i).click();
    
          // confirm we are on the dashboard page
          cy.url({ timeout: 20000 }).should('include', '/dashboard');
        });
      });

    beforeEach(() => {
      AccessPointsPage.visit('/dashboard/access-control/access-management');
    // ensures page loaded
    cy.get('body').should('exist');
  });

  it('should add a new access point with all options', () => {
    // Open Add Access Point modal
    cy.get('.flex.justify-between > button:nth-child(2)').click();

    // Fill Access Point Name
    cy.get('[data-id="name-input"]').type('Main Gate');

    // Fill Description
    cy.get('[data-id="description-input"]').type('Main entrance to estate.');

    // Select Entry
    cy.get('[data-id="isEntry-checkbox"]').check();

    // Select Exit
    cy.get('[data-id="isExit-checkbox"]').check();

    // Toggle Main Access Point
    cy.contains('Main Access Point?').parent().find('input[type="checkbox"], [role="switch"], [type="checkbox"]').check({ force: true });

    // Toggle Visitor Allowed
    cy.contains('Visitor Allowed?').parent().find('input[type="checkbox"], [role="switch"], [type="checkbox"]').check({ force: true });

    // Save the new access point
    cy.contains('button', 'Save').click();

    // Assert the new row is present (by name)
    cy.contains('td', 'Main Gate').should('exist');
  });

  it('shows error if Access Point Name is empty', () => {
    cy.get('.flex.justify-between > button:nth-child(2)').click();

    // Try to save without filling Access Point Name
    cy.get('[data-id="description-input"]').type('Some description');
    cy.contains('button', 'Save').click();

    // Error selector for Access Point Name
    cy.get('[label="Access Point Name"]').find('.error').should('be.visible');
  });

  it('can cancel adding access point', () => {
    cy.get('.flex.justify-between > button:nth-child(2)').click();

    // Click cancel
    cy.contains('button', 'Cancel').click();

    // Modal should be closed
    cy.contains('New Access Point').should('not.exist');
  });
});