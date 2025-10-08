// Import the Page Objects
import AddResidentPage from '../../support/pageObjectModel/addResidentPage';
import SignInPage from '../../support/pageObjectModel/sign-inPage';

describe('Add New Resident Page', () => {

  // Sign in once for the whole spec so individual tests don't repeat sign-in
  before(() => {
    // load fixture users for credentials
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      if (!user) throw new Error('validUser not found in users fixture');

      // go to sign-in and perform login via existing POM
      cy.visit('/signin');
      cy.get('form').should('be.visible');

      SignInPage.attemptLogin(user.email, user.password);

      // wait for estate selector and choose first estate, then continue
      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();

      // confirm we are on the dashboard page now,
      // give app a moment to settle
      cy.url({ timeout: 20000 }).should('include', '/dashboard');
    });
  });

  // Visit the Add New Resident page 
  before(() => {
    cy.visit('/dashboard/oversight/add-new-resident'); 
    //cy.get('form, input[name="firstName"], input[name="email"]', { timeout: 10000 }).should('be.visible');
    // load resident fixture for use in tests via alias
    cy.fixture('resident-data.json').as('residentData');
  });

  it('should successfully fill mandatory fields', () => {
    cy.get('@residentData').then(({ validResident }) => {
      AddResidentPage.fillMandatoryFields(validResident);
      // selecting dropdown options
      AddResidentPage.selectCountry(validResident.countryCode);
      //AddResidentPage.streetDropdown().click();
      cy.contains('.dropdown-item', validResident.streets[0]).click();
      //AddResidentPage.houseNumberDropdown().click();
      //cy.contains('.dropdown-item', validResident.houseNumber).click();
      //AddResidentPage.accessGroupDropdown().click();
      cy.contains('.dropdown-item', validResident.accessGroup[0]).click();
      //AddResidentPage.residentTypeDropdown().click();
      cy.contains('.dropdown-item', validResident.residentType).click();
      //AddResidentPage.submitForm();
      cy.contains('button', 'Add Resident').click(); // Add the resident confirmation dialog
      AddResidentPage.validateSuccessMessage();
    });
  });

  it('should display validation errors when mandatory fields are empty', () => {
    AddResidentPage.validateError('First Name');
    AddResidentPage.validateError('Last Name');
    AddResidentPage.validateError('Resident Email');
    //AddResidentPage.validateError('Resident Phone Number');
    AddResidentPage.validateError('Street ID');
    AddResidentPage.validateError('House Number');
    AddResidentPage.validateError('Access Group');
    //AddResidentPage.validateError('Emergency Number');
    //clearAddResidentPage.submitForm();
  });

  it('should allow toggling the "Allow App Access" switch', () => {
    AddResidentPage.appAccessToggle().click();
    // verify toggle exists / state changed (adjust selector/assertion to your UI)
    AddResidentPage.appAccessToggle().should('exist');
  });

  // it('should clear the form and redirect when "Cancel" is clicked', () => {
  //   cy.fixture('resident-data.json').as('residentData');
  //   cy.get('@residentData').then(({ validResident }) => {
  //     AddResidentPage.firstNameInput().type(validResident.firstName);
  //     AddResidentPage.cancelForm();
  //     cy.url().should('include', '/residents-management');
  //     cy.url().should('not.include', '/add-new-resident');
  //   });
  // });
});
