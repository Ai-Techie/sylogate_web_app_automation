import SignInPage from '../../support/pageObjectModel/sign-inPage';
import ResidentsListPage from '../../support/pageObjectModel/residentsListPage';
import CollectionsPage from '../../support/pageObjectModel/collectionsPage';

const RESIDENTS_LIST_URL = '/dashboard/oversight/residents-list';

describe('Resident Collections - toggle bill active/inactive', () => {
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
    });

    cy.url({ timeout: 30000 }).should('include', '/dashboard');
    cy.visit(RESIDENTS_LIST_URL);
    cy.get('table tbody tr', { timeout: 10000 }).should('exist');
  });

  it('should toggle the first collection bill: disables if active, activates if inactive (based on action icon)', () => {
    // Open first resident detail page
    ResidentsListPage.goToFirstResidentDetails();

    // Open Collections tab
    CollectionsPage.goToCollectionsTab();

    // Ensure the first collection row is present
    CollectionsPage.getFirstCollectionRow().should('exist');

    CollectionsPage.firstActionIconType().then((iconType) => {
      // iconType is 'pause' | 'play' | 'any' | 'none'
      if (iconType === 'pause') {
        // pause icon visible -> disable flow
        CollectionsPage.clickPauseIconOnFirstCollection();

        // Expected modal text for disable
        const expectedModalText = 'Do you want to disable this bill?';
        CollectionsPage.getModalText().should('contain.text', expectedModalText);

        CollectionsPage.confirmDisable();
        CollectionsPage.validateSuccessToast(/Bill Disabled Successfully/i);
        CollectionsPage.getFirstCollectionStatus().then((statusAfter) => {
          expect((statusAfter || '').trim().toLowerCase()).to.match(/inactive/);
        });
      } else if (iconType === 'play') {
        // play icon visible -> activate flow
        CollectionsPage.clickPlayIconOnFirstCollection();

        // Expected modal text for activate
        const expectedModalText = 'Do you want to activate this bill?';
        CollectionsPage.getModalText().should('contain.text', expectedModalText);

        CollectionsPage.confirmActivate();
        CollectionsPage.validateSuccessToast(/Bill Activated Successfully/i);
        CollectionsPage.getFirstCollectionStatus().then((statusAfter) => {
          expect((statusAfter || '').trim().toLowerCase()).to.match(/active/);
        });
      } else if (iconType === 'any') {
        // Some other icon visible, check status text to decide
        CollectionsPage.getFirstCollectionStatus().then((statusText) => {
          const status = (statusText || '').trim().toLowerCase();
          if (status.includes('active')) {
            CollectionsPage.clickPauseIconOnFirstCollection();
            CollectionsPage.getModalText().should('contain.text', 'Do you want to disable this bill?');
            CollectionsPage.confirmDisable();
            CollectionsPage.validateSuccessToast(/Bill Disabled Successfully/i);
          } else if (status.includes('inactive')) {
            CollectionsPage.clickPlayIconOnFirstCollection();
            CollectionsPage.getModalText().should('contain.text', 'Do you want to activate this bill?');
            CollectionsPage.confirmActivate();
            CollectionsPage.validateSuccessToast(/Bill Activated Successfully/i);
          } else {
            throw new Error(`Unable to determine action from statusText='${statusText}'`);
          }
        });
      } else {
        throw new Error('No action icon found in the first collection row; cannot toggle.');
      }
    });
  });
});