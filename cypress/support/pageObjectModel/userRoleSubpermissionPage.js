

const USER_ROLE_URL = '/dashboard/estate-management/staff-management?tab=user-role';

class UserRoleSubPermissionPage {
  visitUserRolePage() {
    return cy.visit(USER_ROLE_URL);
  }

  clickAddNewRole() {
    return cy.get('button[data-id="staff-management-user-role-add-new-role-button"]', { timeout: 10000 })
      .should('exist')
      .click({ force: true });
  }

  setTitle(title) {
    if (!title) return;
    return cy.get('input[data-id="title-input"]', { timeout: 7000 })
      .should('exist')
      .clear({ force: true })
      .type(title, { force: true });
  }

  selectStaffApplication(value) {
    const radioSel = `input[name="staffApplicationPermissions"][value="${value}"]`;

    // Select an option if expanded
    return cy.get('body').then(($body) => {
      if ($body.find(radioSel).length) {
        return cy.get(radioSel, { timeout: 6000 }).first().check({ force: true }).should('be.checked');
      }

      // Expand Staff Application
      return cy.contains('span', 'Staff Application', { timeout: 7000 })
        .closest('div._accordion_n2wma_1, div')
        .should('exist')
        .within(() => {
          // Clicks to expand
          cy.get('div._icon_n2wma_6, svg', { timeout: 3000 }).first().scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
        })
        .then(() => {
          // To check the radio after expanding
          return cy.get(radioSel, { timeout: 7000 }).first().check({ force: true }).should('be.checked');
        });
    });
  }

  // To togggle a group-level permission
  togglePermission(dataId) {
    const selector = `input[data-id="${dataId}"], [data-id="${dataId}"]`;
    return cy.get(selector, { timeout: 6000 })
      .should('exist')
      .first()
      .then(($el) => {
        if ($el.is('input')) {
          if (!$el.prop('checked')) {
            return cy.wrap($el).scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
          }
          return;
        }
        return cy.wrap($el).scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
      });
  }

  // To select multiple sub-permissions
  selectPermissions(dataIds = []) {
    if (!Array.isArray(dataIds) || dataIds.length === 0) return cy.wait(50);
    return dataIds.reduce((chain, id) => {
      return chain.then(() => this.togglePermission(id).then(() => cy.wait(120)));
    }, cy.wrap(null));
  }

  clickCreate() {
    // To remove overlays that might block the button
    cy.get('body').then(($body) => {
      const overlays = $body.find('.intercom-launcher, .chat-widget, .sc-feedback-button, .cy-chat, #onfido-mount, .support-widget');
      if (overlays && overlays.length) cy.wrap(overlays).invoke('remove');
    });

    return cy.contains('button', /^Create$/i, { timeout: 10000 })
      .should('exist')
      .then(($btn) => {
        cy.wrap($btn).scrollIntoView({ offset: { top: -120, left: 0 } });
        return cy.wrap($btn).click({ force: true }).then(() => cy.wait(400));
      });
  }

  // Assert the role was created
  assertRoleCreated(title) {
    cy.contains(/Role Created Successfully/i, { timeout: 10000 }).should('be.visible');

    // Enter the user role title and search for it
    cy.get('input[placeholder="Search Role"], input[aria-label="Search Role"], input[type="search"], input[placeholder*="Search"]', { timeout: 2000 })
      .then(($search) => {
        if ($search && $search.length) {
          cy.wrap($search.first()).clear({ force: true }).type(title, { force: true });
        } else {
          cy.reload();
          cy.get('table', { timeout: 10000 }).contains('td', title, { timeout: 10000 }).should('exist');
        }
      });
  }
}

export default new UserRoleSubPermissionPage();