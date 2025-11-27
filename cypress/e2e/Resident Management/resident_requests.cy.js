import SignInPage from '../../support/pageObjectModel/sign-inPage';
import ResidentRequestsPage from '../../support/pageObjectModel/residentRequestsPage';

const RESIDENT_REQUESTS_URL = 'https://sylogate-estate-app-development.netlify.app/dashboard/oversight/resident-requests';

describe('Resident Requests - tabs clickable', () => {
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

    // Wait until redirection to the dashboard and then navigate to Resident Requests.
    cy.url({ timeout: 30000 }).should('include', '/dashboard');

    // Intercept the main requests API call for pending requests
    cy.intercept('GET', '**/resident-requests/**status=PENDING**').as('getResidentRequestsPending');

    // Visit the Resident Requests page
    cy.visit(RESIDENT_REQUESTS_URL);

    // Wait for the pending requests network call to complete
    cy.wait('@getResidentRequestsPending', { timeout: 20000 });
    
  });
});

  it('should be able to click on the Pending Requests tab', () => {
    // click Pending Requests and assert it becomes active
    ResidentRequestsPage.clickTabByLabel('Pending Requests');
    ResidentRequestsPage.assertTabIsActive('Pending Requests'), { timeout: 20000 };
  });

  it('should be able to click on the Approved Requests tab', () => {
    ResidentRequestsPage.clickTabByLabel('Approved Requests');
    ResidentRequestsPage.assertTabIsActive('Approved Requests'), { timeout: 20000 };
  });

  it('should be able to click on the Declined Requests tab', () => {
    ResidentRequestsPage.clickTabByLabel('Declined Requests');
    ResidentRequestsPage.assertTabIsActive('Declined Requests'), { timeout: 20000 };
  });
});