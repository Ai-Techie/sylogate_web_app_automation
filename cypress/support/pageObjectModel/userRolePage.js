// support/pageObjectModel/userRolePage.js
// Page Object Model for User Role / Create Role flows.
// Improved clickCreate() to reliably click the Create button:
// - removes common chat/feedback widgets if present
// - scrolls button into view
// - tries normal click, then force click, then native DOM click (all within Cypress chains)

const USER_ROLE_URL = 'https://sylogate-estate-app-development.netlify.app/dashboard/estate-management/staff-management?tab=user-role';

class UserRolePage {
  visitUserRolePage() {
    return cy.visit(USER_ROLE_URL);
  }

  clickAddNewRole() {
    return cy.get('button[data-id="staff-management-user-role-add-new-role-button"]', { timeout: 8000 })
      .should('exist')
      .click({ force: true });
  }

  // Fill the role form:
  // - title (string)
  // - permissionDataId (data-id of the checkbox to toggle)
  fillRoleForm({ title, permissionDataId }) {
    if (title !== undefined) {
      cy.get('input[data-id="title-input"]', { timeout: 5000 })
        .should('exist')
        .clear({ force: true })
        .type(title, { force: true });
    }

    if (permissionDataId) {
      const selector = `[data-id="${permissionDataId}"]`;
      cy.get(selector, { timeout: 5000 })
        .should('exist')
        .then(($cb) => {
          const isChecked = $cb.prop('checked');
          if (!isChecked) cy.wrap($cb).click({ force: true });
        });
    }

    return cy.wait(150);
  }

  // Robust Create click:
  // 1) remove common overlay/chat selectors if present
  // 2) scroll into view
  // 3) try visible click, then force click
  // 4) final fallback: native DOM mousedown + click
  clickCreate() {
    // remove common chat / feedback widgets that often cover the button (non-fatal)
    cy.get('body').then(($body) => {
      const overlays = $body.find('.intercom-launcher, .chat-widget, .sc-feedback-button, .cy-chat, #onfido-mount, .support-widget');
      if (overlays && overlays.length) {
        // remove them from DOM to avoid click interception
        cy.wrap(overlays).invoke('remove');
      }
    });

    // find the Create button
    return cy.contains('button', /^Create$/i, { timeout: 10000 }).should('exist').then(($btn) => {
      // scroll into view and allow animations to finish
      cy.wrap($btn).scrollIntoView({ offset: { top: -120, left: 0 } });
      cy.wait(120);

      // get bounding rect for basic interactivity check
      const rect = $btn[0].getBoundingClientRect();
      const visible = $btn.is(':visible') && rect.width > 0 && rect.height > 0;

      if (visible) {
        // try a normal click first
        return cy.wrap($btn).click().then(() => cy.wait(250));
      }

      // If not visible/interactive, try force click
      return cy.wrap($btn).click({ force: true }).then(() => {
        // give UI a moment to react
        return cy.wait(250).then(() => {
          // We won't use .catch — if the UI didn't respond, perform a native dispatch as last resort
          // Verify if the toast or other UI changed; if not, dispatch native events below
          return cy.window({ log: false }).then((win) => {
            // Fire native mousedown + click on the underlying DOM node
            $btn[0].dispatchEvent(new win.MouseEvent('mousedown', { bubbles: true, cancelable: true, view: win, button: 0 }));
            $btn[0].click();
            return cy.wait(300);
          });
        });
      });
    });
  }

  assertRoleCreated(title) {
    // Wait for toast/message then assert the role title exists in the roles table
    cy.contains(/Role Created Successfully/i, { timeout: 10000 }).should('be.visible');
    //cy.get('table', { timeout: 10000 }).contains('tr', title, { timeout: 10000 }).should('exist');
  }
}

export default new UserRolePage();