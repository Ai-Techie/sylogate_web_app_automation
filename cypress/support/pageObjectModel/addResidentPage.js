
class AddResidentPage {
  // --- Basic Field Locators ---

  firstNameInput() {
    return cy.get('input[name="firstName"]');
  }

  lastNameInput() {
    return cy.get('input[name="lastName"]');
  }

  emailInput() {
    return cy.get('input[name="residentEmail"]');
  }

  phoneInput() {
    return cy.get('input[name="residentPhoneNumber"]');
  }

  countryCodeSelector() {
    //This targets the button that opens the country code dropdown
    return cy.get('label + .selectWrapper .select-container').click();
  }

  selectCountry(dialCode) {
    if (dialCode) {
      this.countrySelector().click();
      cy.contains(`+${dialCode}`).click();
    }
    return this;
  }

  appAccessToggle() {
    return cy.get('input[type="checkbox"].sc-fqCild.kOyhnt.allowAppAccess');
  }

  emergencyNumberInput() {
    return cy.get('input[name="emergencyNumber"]').clear().type('8031234567');
  }

  // --- Dropdown Field Locators ---

streetDropdown() {
// to select street dropdown
    cy.get('div[name="streetId"]').find('> div:nth-of-type(2)').click().then(() => {
      if ("optionText") {
        cy.contains("Lekki Phase 1", { timeout: 8000 }).click();
      } else {
        cy.get('body').find('div,li,span').filter((i, el) => !!el.textContent.trim()).first().click({ force: true });
      }
    });

  }

houseNumberDropdown() {
    // to select house number dropdown
    return cy.get('div[name="houseNumber"]').find('> div:nth-of-type(2)').click().then(() => {
      if ("7") {
        cy.contains("7", { timeout: 10000 }).click({ force: true });
      } else {
        cy.get('body').find('div,li,span').filter((i, el) => !!el.textContent.trim()).first().click({ force: true });
      }
    });
  }
  

  // to select access group dropdown
  accessGroupDropdown() {
    return cy.get('div[name="accessGroup"]').find('> div:nth-of-type(2)').click().then(() => {
      if ("Premium Residents") {
        cy.contains("Premium Residents", { timeout: 10000 }).click({ force: true });
      } else {
        cy.get('body').find('div,li,span').filter((i, el) => !!el.textContent.trim()).first().click({ force: true });
      }
    });
  }

  /**
   * Returns the clickable element for the 'Resident Type' dropdown.
   */
  residentTypeDropdown() {
    return cy.get('div[name="residentType"]').find('> div:nth-of-type(2)').click().then(() => {
      if ("Home Owner") {
        cy.contains("Home Owner", { timeout: 10000 }).click({ force: true });
      } else {
        cy.get('body').find('div,li,span').filter((i, el) => !!el.textContent.trim()).first().click({ force: true });
      }
    });
  }

  // --- Reusable Actions ---

  /**
   * @param {Cypress.Chainable<JQuery<HTMLElement>>} dropdownElement - The Cypress object for the dropdown control.
   * @param {string} optionText - The visible text of the option to select.
   */
  selectDropdownOption(dropdownElement, optionText) {
    if (optionText) {
      dropdownElement.click(); // 1. Click the dropdown to open the menu
      cy.contains(optionText).click(); // 2. Find the option by its text and click it
    }
  }

  // --- High-Level Page Actions ---

  /**
   * Fills all mandatory fields on the "Add New Resident" form.
   * @param {object} residentData - An object containing the data for the new resident.
   */
  fillMandatoryFields(residentData = {}) {
    if (residentData.firstName) this.firstNameInput().clear().type(residentData.firstName);
    if (residentData.lastName) this.lastNameInput().clear().type(residentData.lastName);
    if (residentData.email) this.emailInput().clear().type(residentData.email);
    this.selectCountry(residentData.countryCode);
    if (residentData.phone) this.phoneInput().clear().type(residentData.phone);
    //if (residentData.emergencyNumber) this.emergencyNumberInput().clear().type(residentData.emergencyNumber);

    // using the reusable method to select dropdown options
    this.selectDropdownOption(this.streetDropdown(), residentData.street);
    this.selectDropdownOption(this.houseNumberDropdown(), residentData.houseNumber);
    this.selectDropdownOption(this.accessGroupDropdown(), residentData.accessGroup);
    this.selectDropdownOption(this.residentTypeDropdown(), residentData.residentType);

    return this;
  }

  submitForm() {
    return cy.contains(type[button= "Add Resident"]).click();
  }

  cancelForm() {
    return cy.contains('button', 'Cancel').click();
  }

  validateSuccessMessage() {
    return cy.contains(/resident (added|created|successfully)|successfully added/i, { timeout: 10000 }).should('be.visible');
  }

  validateError(fieldName) {
    // Checks for an error message associated with the given field name
    return cy.contains(new RegExp(fieldName, 'i')).parent().find('.error-message').should('be.visible');
  }
}

export default new AddResidentPage();

