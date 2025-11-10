

class AddResidentPage {
  // Basic input getters
  firstNameInput() { return cy.get('form').find('input[name="firstName"]', { timeout: 10000 }); }
  lastNameInput() { return cy.get('form').find('input[name="lastName"]', { timeout: 10000 }); }
  emailInput() { return cy.get('form').find('input[name="residentEmail"]', { timeout: 10000 }); }
  phoneInput() { return cy.get('form').find('input[name="residentPhoneNumber"]', { timeout: 10000 }); }
  emergencyNumberInput() { return cy.get('form').find('input[name="emergencyNumber"]', { timeout: 10000 }); }

  appAccessToggle() {
    return cy.get('form').find('span.sc-gLaqbQ.bzQkjQ.slider', { timeout: 5000 });
  }


  // - inputId: 'react-select-2-input' => listbox id '#react-select-2-listbox'
  openSelectInputAndGetListboxId(inputId) {
    const inputSelector = `input#${inputId}`;
    const listboxId = inputId.replace('-input', '-listbox'); // react-select-<n>-listbox
    // Click the input to open the portal listbox, then return the listbox id for further operations.
    return cy.get(inputSelector, { timeout: 6000 }).first().scrollIntoView().click({ force: true }).then(() => {
      return cy.wrap(`#${listboxId}`);
    });
  }


  // - inputId: e.g. 'react-select-2-input'
  // - preferredText: optional RegExp/string to prefer when selecting
  selectOptionByInputId(inputId, preferredText) {
    // Compute listbox id and then operate inside it (within) like the Access Group test.
    return this.openSelectInputAndGetListboxId(inputId).then((listboxSelector) => {
      // Ensure the listbox is visible and then scope inside it
      return cy.get(listboxSelector, { timeout: 8000 }).should('be.visible').within(($listbox) => {
        if (preferredText) {
          // Try preferred text first (scoped within the listbox)
          return cy.contains(preferredText, { timeout: 1500 }).then(
            ($el) => {
              // Found preferred option — click it and return the element
              return cy.wrap($el).click({ force: true }).then(() => cy.wrap($el));
            },
            // Not found: fallback to first visible role="option"
            () => {
              return cy.get('[role="option"]').filter(':visible').first().then(($opt) => {
                if (!$opt || !$opt.length) throw new Error(`No visible options found in ${listboxSelector}`);
                return cy.wrap($opt).click({ force: true }).then(() => cy.wrap($opt));
              });
            }
          );
        }
        // No preferred text provided — pick first visible option
        return cy.get('[role="option"]').filter(':visible').first().then(($opt) => {
          if (!$opt || !$opt.length) throw new Error(`No visible options found in ${listboxSelector}`);
          return cy.wrap($opt).click({ force: true }).then(() => cy.wrap($opt));
        });
      });
    });
  }

  // Field-specific wrappers that use the proven pattern
  selectStreetFirst() {
    // input id based on your outerHTML: react-select-2-input
    return this.selectOptionByInputId('react-select-2-input', /Test Street A/i).then(() => {
      // verify singleValue updated
      return cy.get('div.css-1g5rk0c .css-10xov4d-singleValue', { timeout: 3000 }).should('contain.text', 'Test Street A');
    });
  }

  selectHouseNumberFirst() {
    return this.selectOptionByInputId('react-select-3-input').then(() => {
      return cy.get('div.inputAndSpinnerDiv[data-id="houseNumber-input"] .css-10xov4d-singleValue', { timeout: 3000 }).should(($el) => {
        expect($el.text().trim().length).to.be.greaterThan(0);
      });
    });
  }

  selectAccessGroupFirst() {
    return this.selectOptionByInputId('react-select-4-input').then(() => {
      return cy.get('div.inputAndSpinnerDiv[data-id="accessGroup-input"] .css-10xov4d-singleValue', { timeout: 3000 }).should(($el) => {
        expect($el.text().trim().length).to.be.greaterThan(0);
      });
    });
  }

  selectResidentTypeFirst() {
    return this.selectOptionByInputId('react-select-5-input').then(() => {
      return cy.get('div.css-1g5rk0c .css-10xov4d-singleValue', { timeout: 3000 }).should(($el) => {
        expect($el.text().trim().length).to.be.greaterThan(0);
      });
    });
  }

  // Fill mandatory text fields helper
  fillMandatoryFields(residentData = {}) {
    if (residentData.firstName) this.firstNameInput().clear({ force: true }).type(residentData.firstName);
    if (residentData.lastName) this.lastNameInput().clear({ force: true }).type(residentData.lastName);
    if (residentData.email) this.emailInput().clear({ force: true }).type(residentData.email);
    if (residentData.phone) this.phoneInput().clear({ force: true }).type(residentData.phone);
    return this;
  }

  submitForm() {
    return cy.get('button[data-id="addResident-submit-button"]', { timeout: 5000 }).should('be.visible').scrollIntoView().click({ force: true });
  }

  cancelForm() {
    return cy.get('form', { timeout: 5000 }).then(($form) => {
      const btn = $form.find('button, a').filter((i, el) => (el.textContent || '').trim() === 'Cancel').first();
      if (btn && btn.length) return cy.wrap(btn).click({ force: true });
      return cy.contains(/Residents List/i, { timeout: 5000 }).click({ force: true });
    });
  }

  validateSuccessMessage() {
    return cy.contains(/Resident Created Successfully/i, { timeout: 15000 }).should('be.visible');
  }
}

export default new AddResidentPage();