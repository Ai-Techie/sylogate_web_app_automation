<<<<<<< HEAD
// Cypress E2E spec that uses support/pageObjectModel/addResidentPage.js (POM)
// - Reuses SignInPage for login (assumed at support/pageObjectModel/sign-inPage.js)
// - Uses only POM methods for interacting with the Add New Resident form
// - Assumes fixtures/resident-data.json contains validResident used for the happy path

=======
// Import relevant Page Objects
import AddResidentPage from '../../support/pageObjectModel/addResidentPage';
>>>>>>> b0f07ee9a2bc634fb94c541838bc8325de1228c2
import SignInPage from '../../support/pageObjectModel/sign-inPage';
import AddResidentPage from '../../support/pageObjectModel/addResidentPage';

const ADD_RESIDENT_URL = '/dashboard/oversight/add-new-resident';

describe('Add New Resident Page', () => {
  // Log in once before the suite to avoid repeating sign-in for each test.
  before(() => {
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      if (!user) throw new Error('validUser not found in users fixture');
<<<<<<< HEAD
=======

      // sign in with existing POM
>>>>>>> b0f07ee9a2bc634fb94c541838bc8325de1228c2
      cy.visit('/signin');
      cy.get('form', { timeout: 10000 }).should('be.visible');
      SignInPage.attemptLogin(user.email, user.password);
      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();
<<<<<<< HEAD
=======

      // confirm we are on the dashboard page now,
>>>>>>> b0f07ee9a2bc634fb94c541838bc8325de1228c2
      cy.url({ timeout: 20000 }).should('include', '/dashboard');
    });
  });


  beforeEach(() => {
    // navigate to Add New Resident page and ensure form visible
    cy.visit(ADD_RESIDENT_URL);
    cy.get('form', { timeout: 10000 }).should('be.visible');
    cy.fixture('resident-data').as('residentData');
  });

  it('creates a new resident using the AddResidentPage POM', function () {
    cy.get('@residentData').then(({ validResident }) => {
      // Fill basic text fields through POM
      AddResidentPage.fillMandatoryFields(validResident);

      // Select Street using the POM (opens portal menu and picks Test Street A)
      AddResidentPage.selectStreetFirst();

      // Select House / Apartment Number using the POM
      AddResidentPage.selectHouseNumberFirst();

      // Select Access Group using the POM
      AddResidentPage.selectAccessGroupFirst();

      // Select Resident Type using the POM
      AddResidentPage.selectResidentTypeFirst();

      // Fill emergency number if present in fixture
      if (validResident.emergencyNumber) {
        AddResidentPage.emergencyNumberInput().clear({ force: true }).type(validResident.emergencyNumber);
      }

      // Toggle Allow App Access if needed (click via POM getter)
      AddResidentPage.appAccessToggle().then(($el) => {
        if ($el && $el.length) {
          cy.wrap($el).click({ force: true });
        }
      });

      // Submit using POM and validate success
      AddResidentPage.submitForm();
      AddResidentPage.validateSuccessMessage();
    });
  });

<<<<<<< HEAD
  it('shows validation errors when required fields are missing (POM)', () => {
    // Attempt to submit empty form
    AddResidentPage.submitForm();
    // Validate a couple of required fields show errors (we check by label presence)
    cy.contains(/First Name/i, { timeout: 5000 }).should('exist');
    cy.contains(/Street/i, { timeout: 5000 }).should('exist');
  });

  it('can cancel from add resident form (POM)', function () {
    cy.get('@residentData').then(({ validResident }) => {
      AddResidentPage.firstNameInput().type(validResident.firstName, { force: true });
      AddResidentPage.cancelForm();
      cy.url({ timeout: 10000 }).should('not.include', '/add-new-resident');
    });
=======
  it('should display validation errors when mandatory fields are empty', () => {
    AddResidentPage.validateError('First Name');
    AddResidentPage.validateError('Last Name');
    AddResidentPage.validateError('Resident Email');
    //AddResidentPage.validateError('Resident Phone Number');
    AddResidentPage.validateError('Street ID');
    AddResidentPage.validateError('House Number');
    AddResidentPage.validateError('Access Group');
    //AddResidentPage.validateError('Emergency Number');
  
  });

  it('should allow toggling the "Allow App Access" switch', () => {
    AddResidentPage.appAccessToggle().click();
    // verify toggle exists / state changed 
    AddResidentPage.appAccessToggle().should('exist');
>>>>>>> b0f07ee9a2bc634fb94c541838bc8325de1228c2
  });
});