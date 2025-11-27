

class CollectionsPage {
  visitCollectionsUrl() {
    return cy.visit('https://sylogate-estate-app-development.netlify.app/dashboard/estate-management/collections-management');
  }

  // Click the Collections tab method
  clickCollectionsTab() {
     return cy.get('svg', { timeout: 10000 }).then(($svgs) => {
      // Find the first svg whose outerHTML contains the stable path fragment
      const match = Array.from($svgs).find((el) => {
        try {
          return el.outerHTML && el.outerHTML.includes('M5.00033 4.99935');
        } catch (e) {
          return false;
        }
      });

      if (match) {
        const $match = Cypress.$(match);
        const $label = $match.closest('label');
        if ($label && $label.length) {
          return cy.wrap($label.first()).click({ force: true });
        }
        // fallback: click the svg itself
        return cy.wrap($match.first()).click({ force: true });
      }

      // If not found, throw a clear error
      throw new Error('Collections tab SVG not found using the provided SVG fragment.');
    });
  }

  // Click the "Create New Collection" button in the Collections page
  clickCreateNewCollection() {
    return cy.contains('button', /Create New Collection/i, { timeout: 8000 }).first().click({ force: true });
  }

  // Fill the form
  fillCollectionForm({ name, description, amount, gracePeriodDays }) {
    if (name) {
      cy.get('input[data-id="name-input"], input[name="name"]', { timeout: 5000 })
        .should('exist')
        .clear()
        .type(name, { force: true });
    }

    // Description
    if (description) {
      cy.get('textarea[data-id="description-input"], textarea[name="description"]', { timeout: 5000 })
        .should('exist')
        .clear()
        .type(description, { force: true });
    }

    // Pick a start date
    
    const startInput = Cypress.$('input[name="startDate"], input[placeholder*="Start"], input[placeholder*="start"]');
    if (startInput && startInput.length) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const iso = `${yyyy}-${mm}-${dd}`;
      cy.wrap(startInput.first()).clear({ force: true }).type(iso, { force: true });
    }

    // // Recurring payment: pick "Yes" radio button
    // const recurring = Cypress.$('input[name="recurring"][value="true"]');
    // if (recurring && recurring.length) {
    //   cy.wrap(recurring.first()).check({ force: true });
    // }

    // Enter Amount
    if (amount !== undefined) {
      cy.get('input[data-id="amount-input"], input[name="amount"]', { timeout: 5000 })
        .should('exist')
        .clear()
        .type(String(amount), { force: true });
    }

    // Grace / Extra payment days
    if (gracePeriodDays !== undefined) {
      const graceInput = Cypress.$('input[data-id="gracePeriodDays-input"], input[name="gracePeriodDays"]');
      if (graceInput && graceInput.length) {
        cy.wrap(graceInput.first()).clear({ force: true }).type(String(gracePeriodDays), { force: true });
      }
    }

    // Assign residents: choose "All Residents"
    const allResident = Cypress.$('input[name="residentType"][value="allResident"]');
    if (allResident && allResident.length) {
      cy.wrap(allResident.first()).check({ force: true });
    }

    return cy.wait(300);
  }

  // Click "Create Collection" button to create the collection
  clickCreateCollection() {
    return cy.contains('button', /^Create Collection$/i, { timeout: 8000 }).first().click({ force: true });
  }

  // Assert the success toast / message is visible
  assertCollectionCreated() {
    return cy.contains(/Collection created successfully/i, { timeout: 10000 }).should('be.visible');
  }
}

export default new CollectionsPage();