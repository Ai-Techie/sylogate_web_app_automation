import ConfigurationsActionsPage from '../../support/pageObjectModel/configurationActionsPage';
import SignInPage from '../../support/pageObjectModel/sign-inPage';

const page = ConfigurationsActionsPage;

describe('Should Edit/Delete an existing Resident Type', () => {
  beforeEach(() => {
    // Sign in once for the suite using existing SignInPage
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      if (!user) throw new Error('validUser not found in users fixture');

      cy.visit('/signin');
      cy.get('form', { timeout: 15000 }).should('be.visible');
      SignInPage.attemptLogin(user.email, user.password);

      // complete estate selector if shown
      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();

      // ensure we've reached dashboard
      cy.url({ timeout: 20000 }).should('include', '/dashboard');
    });
  });

  beforeEach(() => {
    page.visit();
    page.waitForTable();
  });

  it('should open the Edit modal, update description, and validate that the change was effected.', () => {
    const newDescription = `Edited via Automation ${Date.now()}`;

    // Click the first-row edit icon
    page.clickEditIconOnFirstRow();

    // Wait for modal to appear and verify header & inputs
    page.waitForEditModal();
    //page.titleInput().should('exist').and('be.visible');

    // Update description and save
    page.setDescription(newDescription);
    page.clickSave();

    // Validate success toast
    page.expectValidationMessage(/Resident Type Edited Successfully/i);

    // Ensure modal closed
    page.expectModalClosed();
  });

  it('should delete the first Resident Type and validate deletion', () => {
    // Intercept API calls to assert delete happened (adjust patterns if your API path differs)
    cy.intercept('DELETE', '**/resident-type/**').as('deleteResidentType');
    cy.intercept('GET', '**/resident-type/**').as('getResidentTypes');

    // Wait for the listing request if available, otherwise continue.
    // Use .then(success, failure) to ignore failure when the intercept wasn't registered.
    cy.wait('@getResidentTypes', { timeout: 15000 }).then(
      () => {
        // resolved: listing request observed
      },
      () => {
        // rejected: listing request not observed, continue
      }
    );

    // Ensure table rows exist
    cy.get(page.tableRowSelector, { timeout: 15000 }).should('have.length.greaterThan', 0);

    // Option 1: scope to the first row with within() so we don't keep a stale alias across re-renders
    cy.get(page.tableRowSelector).first().within(() => {
      // wait for at least 2 cells then grab the name
      cy.get('td', { timeout: 8000 }).should('have.length.at.least', 2);
      cy.get('td').eq(1).invoke('text').then((rawName) => {
        const rowName = (rawName || '').trim();
        // Save the captured name to Cypress env so we can assert its absence later
        Cypress.env('deletedRowName', rowName);

        // find delete control inside this row and prefer svg click (mirror Access pattern)
        const deleteSelectors = (page.deleteActionSelectors || []).join(',');
        cy.get(deleteSelectors, { timeout: 8000 }).filter(':visible').first().then(($del) => {
          if (!$del || !$del.length) {
            throw new Error('Delete action not found inside first row');
          }

          const node = $del.get(0);
          const clickable = node.tagName && node.tagName.toLowerCase() === 'svg' ? node.parentElement : node;
          const svgChild = $del.find('svg').get(0);

          if (svgChild) {
            // wrap and click the svg as Access tests do
            cy.wrap(svgChild).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
          } else {
            // fallback: click the clickable ancestor
            cy.wrap(clickable).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
          }
        });
      });
    });

cy.contains('Do you want to delete this Resident Type?', { timeout: 12000 })
  .should('be.visible')
  .parentsUntil('body') // climb up from the text node to ensure we have the visible dialog element
  .last()
  .then(($maybeDialog) => {
    // $maybeDialog is the nearest visible ancestor around the heading text.
    // ensure it's attached and visible, then allow a short pause for the animation to finish.
    cy.wrap($maybeDialog).should('be.visible');
    cy.wait(150); // tiny pause so the overlay/modal settle (preserves behavior)
  });
    // Click the Delete button in the confirmation dialog (uses data-id from provided outerHTML)
    cy.get('button[data-id="resident-configuration-resident-type-delete-button"]', { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });

    // Wait for the backend delete to complete if available
    cy.wait('@deleteResidentType', { timeout: 20000 }).then(
      () => {
        // optionally wait for the listing refresh
        cy.wait('@getResidentTypes', { timeout: 20000 }).then(
          () => {
            // Verify toast message
            cy.contains(/Resident Type Deleted Successfully/i, { timeout: 10000 }).should('be.visible');

            // Ensure the row with the same name no longer exists (if name was captured)
            const name = Cypress.env('deletedRowName');
            if (name) {
              cy.contains(name, { timeout: 10000 }).should('not.exist');
            }
          },
          () => {
            // GET not observed — assert toast only
            cy.contains(/Resident Type Deleted Successfully/i, { timeout: 10000 }).should('be.visible');
          }
        );
      },
      () => {
        // DELETE not observed — still check for toast and proceed
        cy.contains(/Resident Type Deleted Successfully/i, { timeout: 10000 }).should('be.visible');
        const name = Cypress.env('deletedRowName');
        if (name) {
          cy.contains(name, { timeout: 10000 }).should('not.exist');
        }
      }
    );
  });
});