class AddressesPage {
  visit() {
    // adjust if your addresses page route differs
    return cy.visit('/dashboard/access-control/addresses');
  }

newAddressButton() {
  // button with svg and text "New Address"
  return cy.contains('button', /New\s*Address/i, { timeout: 10000 });
}
      
  

  openNewAddressModal() {
    this.newAddressButton()
    .scrollIntoView()
    .should('be.visible')
    .click();
    return this;
  }

  nameField() {
    return cy.get('input[data-id="streetName-input"], input[name="streetName"]').first();
  }

  houseNumbersField() {
    return cy.get('input[data-id="houseNumbers-input"], input[name="houseNumbers"]').first();
  }

  saveButton() {
    return cy.get('._btnGroup_1hoem_29').contains('button', 'Save').first();
  }

  cancelButton() {
    return cy.get('._btnGroup_1hoem_29').contains('button', 'Cancel').first();
  }

  submitNewAddress(street, houseNumbers) {
    if (street) this.nameField().clear().type(street);
    if (houseNumbers) this.houseNumbersField().clear().type(houseNumbers);
    this.saveButton().click();
    return this;
  }

  cancelNewAddress() {
    this.cancelButton().click();
    return this;
  }

  // Table / list helpers
  table() {
    return cy.get('table, .ant-table, .addresses-table').first();
  }

  findRowByStreet(street) {
    //return this.table().contains('td, div', street).closest('tr');
    return cy.get('body').contains('td, div', street, { timeout: 10000 });
  //}

  // // Edit and delete address functionalities
  // editAddress(streetName, editedStreetName, editedHouseNumbers) {
  //   cy.get(`[data-row-street="${streetName}"] [data-tooltip-id="address"]`)
  //   .click({ shiftKey: true, force: true }); // Click the edit icon within that row
  //   // this.findRowByStreet(streetName)
  //   // .find('[data-tooltip-id="address"]')
  //   // .second()
  //   // .click();
  //   this.nameField().clear().type(editedStreetName);
  //   this.houseNumbersField().clear().type(editedHouseNumbers);
  //   this.saveButton().click();
  //   return this;
  // }

  //  deleteAddress(streetName) {
  //   this.findRowByStreet(streetName).find('[data-tooltip-content="Delete Address"]').click();
  //   cy.contains('button', /Delete|Confirm/i).click(); // confirm delete
  //   return this;
  }
}

export default new AddressesPage();