class ConfigurationsPage {
  visitAbsolute() {
    return cy.visit('https://sylogate-estate-app-development.netlify.app/dashboard/oversight/configurations');
  }

  // Disable common floating overlays that may block clicks
  disableFloatingOverlays() {
    return cy.document().then((doc) => {
      const id = 'cypress-disable-overlays';
      if (!doc.getElementById(id)) {
        const style = doc.createElement('style');
        style.id = id;
        style.innerHTML = `
          .chat-widget, .chat-bubble, .floating, .help-widget, .widget, .c-widget, .js-widget, .rcw-launcher {
            pointer-events: none !important;
          }
        `;
        doc.head.appendChild(style);
      }
      return cy.wrap(null);
    });
  }

  // Robust click for New Category button that handles overlays and does native click fallback
  clickNewCategory() {
    const selector = '[data-id="resident-configurations-new-category-button"]';

    return cy.get(selector, { timeout: 10000 })
      .should('exist')
      .then(($btn) => {
        cy.wrap($btn).scrollIntoView({ offset: { top: -80, left: 0 } }).should('be.visible');
        return this.disableFloatingOverlays().then(() => {
          cy.wrap($btn).click({ force: true });

          // Check synchronously if modal opened; if not, do a native click fallback and wait
          return cy.get('body').then(($body) => {
            const dialog = Cypress.$($body)
              .find('div[role="dialog"], .modal, .ant-modal')
              .filter(':visible')
              .filter((i, el) => (el.textContent || '').includes('New Resident Type'))
              .first();

            if (dialog && dialog.length) {
              return cy.wrap(dialog);
            }

            // Fallback: native click on the real DOM element
            if ($btn[0] && typeof $btn[0].click === 'function') {
              // Perform native click
              $btn[0].click();
            }

            // Wait for modal header to appear
            return cy.contains(/New Resident Type/i, { timeout: 8000 }).should('be.visible');
          });
        });
      });
  }

  // Open the modal and assert visible
  openNewResidentTypeModal() {
    return this.clickNewCategory().then(() => {
      return cy.contains(/New Resident Type/i, { timeout: 8000 }).should('be.visible');
    });
  }

  titleInput() {
    return cy.get('input[name="title"][data-id="title-input"]', { timeout: 5000 });
  }

  descriptionInput() {
    return cy.get('textarea[name="description"][data-id="description-input"]', { timeout: 5000 });
  }

  saveButton() {
    return cy.get('[data-id="resident-configuration-resident-type-save-button"]', { timeout: 5000 });
  }

  cancelButton() {
    return cy.get('[data-id="resident-configuration-resident-type-cancel-button"]', { timeout: 5000 });
  }

  // Fill form fields
  fillResidentType({ name, description }) {
    if (name !== undefined) {
      this.titleInput().clear({ force: true }).type(name, { force: true });
    }
    if (description !== undefined) {
      this.descriptionInput().clear({ force: true }).type(description, { force: true });
    }
    return this;
  }

  submitResidentType() {
    return this.saveButton().scrollIntoView().click({ force: true });
  }

  closeModalViaCancel() {
    return this.cancelButton().click({ force: true });
  }

  // Wait for success toast - "Resident Type Created Successfully"
  assertSuccessToast() {
    return cy.contains(/Resident Type Created Successfully|Resident Type Created/i, { timeout: 10000 }).should('be.visible');
  }

  // Wait for the main page header to be visible
  waitForHeaderVisible({ timeout = 15000 } = {}) {
    return cy.get('main, #root, .main, .page-wrapper, .content', { timeout })
      .filter(':visible')
      .first()
      .contains(/Configurations/i, { timeout });
      //.should('be.visible');
  }

  // Wait for the table to be present
  waitForTableToLoad({ timeout = 15000 } = {}) {
    return cy.get('main, #root, .main, .page-wrapper, .content', { timeout })
      .filter(':visible')
      .first()
      .within(() => {
        cy.get('table, .table, .ant-table', { timeout }).should('be.visible');
        // ensure at least one expected seeded row is present so tests don't race
        //cy.contains('td', /Dependent|Tenant|Home Owner|Squatter|Alejo/i, { timeout }).should('exist');
      });
  }

  // Scope into the application main content to avoid matching sidebar items
  mainScope() {
    return cy.get('main, #root, .main, .page-wrapper, .content', { timeout: 10000 }).filter(':visible').first();
  }

  // Find the table row for a given type name (returns a Cypress chainable wrapping the <tr>)
  findRowByTypeName(typeName) {
    return this.mainScope().within(() => {
      return cy.get('table, .table, .ant-table', { timeout: 10000 })
        .contains('td', typeName, { timeout: 10000 })
        .parents('tr')
        .first();
    });
  }

  // Click the Edit icon for the row with typeName
  clickEditIconFor(typeName) {
    return this.findRowByTypeName(typeName).then(($tr) => {
      return cy.wrap($tr).within(() => {
        // svg has data-id="resident-configuration-resident-type-edit-icon"
        cy.get('svg[data-id="resident-configuration-resident-type-edit-icon"]', { timeout: 5000 })
          .parent()
          .click({ force: true });
      });
    });
  }

  // Click the Delete icon for the row with typeName
  clickDeleteIconFor(typeName) {
    return this.findRowByTypeName(typeName).then(($tr) => {
      return cy.wrap($tr).within(() => {
        // svg has data-id="resident-configuration-resident-type-delete-icon"
        cy.get('svg[data-id="resident-configuration-resident-type-delete-icon"]', { timeout: 5000 })
          .parent()
          .click({ force: true });
      });
    });
  }

  // Wait for and confirm the Delete modal, then click the Delete confirm button
  confirmDelete() {
    // The delete confirmation modal confirm button has:
    // data-id="resident-configuration-resident-type-delete-button"
    return cy.contains(/Do you want to delete this Resident Type\?/i, { timeout: 7000 }).should('be.visible').then(() => {
      return cy.get('[data-id="resident-configuration-resident-type-delete-button"]', { timeout: 5000 }).click({ force: true });
    });
  }

  // Open edit modal for a type and ensure header present
  openEditModalFor(typeName) {
    return this.clickEditIconFor(typeName).then(() => {
      return cy.contains(/Edit Resident Type/i, { timeout: 7000 }).should('be.visible');
    });
  }

  // Assert that a row with given name exists (scoped)
  assertRowExists(typeName) {
    return this.findRowByTypeName(typeName).should('exist');
  }

  // Assert that a row with given name does NOT exist
  assertRowNotExists(typeName) {
    return this.mainScope().within(() => {
      cy.get('table, .table, .ant-table', { timeout: 10000 }).should('be.visible');
      cy.contains('td', typeName).should('not.exist');
    });
  }
}

export default new ConfigurationsPage();