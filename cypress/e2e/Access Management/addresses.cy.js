import AddressesPage from '../../support/pageObjectModel/AddressesPage';
import SignInPage from '../../support/pageObjectModel/sign-inPage';

describe('Addresses - New Address modal and list', () => {
  const streetName = 'Test Street A';
  const houseNumbers = '1,2,3';

  beforeEach(() => {
    // Sign in once for the whole spec so individual tests don't repeat sign-in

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
    
          // confirm we are on the dashboard page now,
          cy.url({ timeout: 20000 }).should('include', '/dashboard');
        });
      });

    beforeEach(() => {
      AddressesPage.visit('/dashboard/access-control/addresses');
    // ensures page loaded
    cy.get('body').should('exist');
  });

  it('User clicks on "New Address" button to open New Address modal', () => {
    AddressesPage.openNewAddressModal();
    AddressesPage.nameField().should('be.visible');
    AddressesPage.houseNumbersField().should('be.visible');
  });

  it('User clicks on "Save" button without filling required fields shows validation errors when required fields are empty', () => {
    AddressesPage.openNewAddressModal();
    AddressesPage.nameField().should('be.visible');
    AddressesPage.houseNumbersField().should('be.visible');
    AddressesPage.saveButton().click();
    // check for validation messaages
    cy.contains(/Street.*required|Street Name is required/i).should('be.visible');
    cy.contains(/House\/Apartment.*required|House\/Apartment Number.*required|House Number is required/i).should('be.visible');
    // close modal to reset
    AddressesPage.cancelNewAddress();
  });

  it('User adds a new address and it shows in the list', () => {
    AddressesPage.openNewAddressModal();
    AddressesPage.submitNewAddress(streetName, houseNumbers);

    // confirm new entry appears in table: street and house numbers
    AddressesPage.findRowByStreet(streetName).should('exist').within(() => {
      cy.contains(streetName[0]).should('exist'); // at least the first street name visible
    });
  });

  it('User clicks on the "Cancel" button, the address does not add , cancels the modal', () => {
    const tempStreet = 'Temp Street X';
    AddressesPage.openNewAddressModal();
    AddressesPage.nameField().type(tempStreet);
    AddressesPage.cancelNewAddress();
    AddressesPage.findRowByStreet(tempStreet).should('not.exist');//confirm street is not in the list
  

  // it('User edits an address and the changes are reflected in the list', () => {
  //   const editedStreetName = 'Edited Street B';
  //   const editedHouseNumbers = '4,5,6';

  //   // Find the edit icon for the existing street and click it
  //   AddressesPage.findRowByStreet(streetName).get('[data-tooltip-id="address"]').click();

  //   // Edit the address details
  //   AddressesPage.nameField().clear().type(editedStreetName);
  //   AddressesPage.houseNumbersField().clear().type(editedHouseNumbers);
  //   AddressesPage.saveButton().click();

  //   // Verify the changes are reflected in the list
  //   AddressesPage.findRowByStreet(editedStreetName).should('exist').within(() => {
  //     cy.contains(editedHouseNumbers.split(',')[0]).should('exist'); // at least the first house number visible
  //   });
  //    // Ensure the old street is no longer present
  //   AddressesPage.findRowByStreet(streetName).should('not.exist'); The selector needs to be worked on.
});
});