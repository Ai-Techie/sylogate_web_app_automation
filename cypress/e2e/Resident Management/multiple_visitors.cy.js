import SignInPage from '../../support/pageObjectModel/sign-inPage';
import ResidentsListPage from '../../support/pageObjectModel/residentsListPage';
import MultipleVisitorsPage from '../../support/pageObjectModel/multipleVisitorsPage';

const RESIDENTS_LIST_URL = '/dashboard/oversight/residents-list';

describe('Multiple Visitors - create custom invite (first resident)', () => {
  beforeEach(() => {
    // sign in and select estate
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      if (!user) throw new Error('Fixture users.validUser not found');
      cy.visit('/signin');
      cy.get('form', { timeout: 10000 }).should('be.visible');
      SignInPage.attemptLogin(user.email, user.password);

      // select an estate and continue
      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();
    });

    // navigate to residents list
    cy.url({ timeout: 30000 }).should('include', '/dashboard');
    cy.visit(RESIDENTS_LIST_URL);
    cy.get('table tbody tr', { timeout: 10000 }).should('exist');
  });

  it('should create a custom invite for Multiple Visitors for an existing resident', () => {
    // open first resident detail
    ResidentsListPage.goToFirstResidentDetails();

    // Navigate to Multiple Visitors tab and open modal
    MultipleVisitorsPage.goToMultipleVisitorsTab();
    MultipleVisitorsPage.openCreateCustomInvite();

    // Fill the modal:
    // - Select first visible Event Type option
    MultipleVisitorsPage.selectFirstEventType();

    // - Select first available door
    MultipleVisitorsPage.selectFirstDoor();

    // - Pick a date
    MultipleVisitorsPage.pickFirstAvailableDate();

    // - Pick the first available start time
    MultipleVisitorsPage.pickFirstStartTime();

    // - Set length of validity to first option
    MultipleVisitorsPage.selectFirstLengthOfValidity();

    // - Save invite
    MultipleVisitorsPage.saveInvite();

    // - Assert success toast
    MultipleVisitorsPage.validateSuccessToast(/Custom Invite Created Successfully/i);

    // - Optionally assert that the invite row appears in the Multiple Visitors list
    MultipleVisitorsPage.getFirstInviteRow().should('exist');
    MultipleVisitorsPage.getFirstInviteEventType().then((t) => {
      expect((t || '').trim().length).to.be.greaterThan(0);
    });
  });

  it('should delete an existing custom invite for an existing resident and verify it is removed', () => {
    // open first resident detail
    ResidentsListPage.goToFirstResidentDetails();

    // Navigate to Multiple Visitors tab
    MultipleVisitorsPage.goToMultipleVisitorsTab();

    // Read the first invite's identifying text (Event Type) so we can assert it's removed later
    MultipleVisitorsPage.getFirstInviteEventType().then((eventType) => {
      // sanity-check the value
      expect((eventType || '').trim().length).to.be.greaterThan(0);

      // Click the delete icon on the first invite (POM targets the SVG as required)
      MultipleVisitorsPage.clickDeleteIconOnFirstInvite();

      // Confirm delete in the modal (scoped click inside modal)
      MultipleVisitorsPage.confirmDeleteInvite();

      // Validate success toast (uses the expected message shown in the app)
      MultipleVisitorsPage.validateDeleteSuccessToast(/Custom Invite Deleted Successfully/i);

      // Finally assert the invite row with the same Event Type no longer exists in the table
      // allow some time for the list to refresh after deletion
      cy.get('table tbody', { timeout: 10000 }).should(($tbody) => {
        const bodyText = $tbody.text();
        expect(bodyText).to.not.contain(eventType);
      });
    });
  });
});