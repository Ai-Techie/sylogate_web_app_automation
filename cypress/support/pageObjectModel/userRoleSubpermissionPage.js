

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

  // Expand a section by label - as a fallback
  _expandSectionByLabel(labelText) {
    return cy.contains(labelText, { timeout: 7000 })
      .closest('div._accordion_n2wma_1, div')
      .should('exist')
      .within(() => {
        cy.get('div._icon_n2wma_6, svg, button', { timeout: 3000 }).first().scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
      })
      .then(() => cy.wait(120));
  }

  // expand section.
  _expandSectionByDataIdFragment(fragment) {
    const selector = `div[data-id*="${fragment}" i]`;
    return cy.get('body').then(($body) => {
      if ($body.find(selector).length) {
        // Using a fresh cy.get to avoid stale element reference
        return cy.get(selector, { timeout: 7000 }).first().within(() => {
          cy.get('div._icon_n2wma_6, svg, button, ._permissionContainer_8o8pf_60', { timeout: 3000 })
            .first()
            .scrollIntoView({ offset: { top: -120, left: 0 } })
            .click({ force: true });
        }).then(() => cy.wait(120));
      }
      // If no matching data-id container, fallback to label expansion
      return this._expandSectionByLabel(fragment.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()));
    });
  }

  // Stable staff application selection
  selectStaffApplication(value) {
    const radioInDiv = `div[data-id="${value}"] input[name="staffApplicationPermissions"], div[data-id="${value}"] input[type="radio"]`;
    const radioByValue = `input[name="staffApplicationPermissions"][value="${value}"]`;
    const accordionDataIdSelector = 'div[data-id="staffApplicationPermissions-accordion"], div[data-id*="staffApplicationPermissions"]';

    return cy.get('body').then(($body) => {
      if ($body.find(radioInDiv).length) {
        return cy.get(radioInDiv, { timeout: 6000 }).first().check({ force: true }).should('be.checked')
          .then(() => cy.contains('Resident Oversight', { timeout: 6000 }).should('be.visible'));
      }

      return cy.get(accordionDataIdSelector, { timeout: 7000 }).then(($acc) => {
        if ($acc && $acc.length) {
          cy.wrap($acc.first()).within(() => {
            cy.get('div._icon_n2wma_6, svg, button', { timeout: 3000 }).first().scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
          });
        } else {
          cy.contains('span', 'Staff Application', { timeout: 7000 })
            .closest('div._accordion_n2wma_1, div')
            .should('exist')
            .within(() => {
              cy.get('div._icon_n2wma_6, svg, button', { timeout: 3000 }).first().scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
            });
        }

        return cy.get('body').then(() => {
          return cy.get(radioInDiv, { timeout: 10000 }).then(($r) => {
            if ($r && $r.length) {
              return cy.wrap($r.first()).click({ force: true }).then(() => cy.contains('Resident Oversight', { timeout: 6000 }).should('be.visible'));
            }
            return cy.get(radioByValue, { timeout: 7000 }).first().click({ force: true }).then(() => cy.contains('Resident Oversight', { timeout: 6000 }).should('be.visible'));
          });
        });
      });
    });
  }

  // Toggle a permission by data-id
  togglePermission(dataId) {
    const selector = `input[data-id="${dataId}"], [data-id="${dataId}"]`;

    if (dataId && dataId.startsWith('RESIDENT_')) {
      // Expand Resident Oversight using the new data-id fragment method
      return this._expandSectionByDataIdFragment('resident').then(() => {
        return cy.get(selector, { timeout: 7000 }).should('exist').first().then(($el) => {
          if ($el.is('input')) {
            if (!$el.prop('checked')) {
              return cy.wrap($el).scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
            }
            return;
          }
          return cy.wrap($el).scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
        });
      });
    }

    // For non-resident permissions.
    return cy.get(selector, { timeout: 6000 }).should('exist').first().then(($el) => {
      if ($el.is('input')) {
        if (!$el.prop('checked')) {
          return cy.wrap($el).scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
        }
        return;
      }
      return cy.wrap($el).scrollIntoView({ offset: { top: -120, left: 0 } }).click({ force: true });
    });
  }

  // Select multiple sub-permissions sequentially
  selectPermissions(dataIds = []) {
    if (!Array.isArray(dataIds) || dataIds.length === 0) return cy.wait(50);
    return dataIds.reduce((chain, id) => {
      return chain.then(() => this.togglePermission(id).then(() => cy.wait(120)));
    }, cy.wrap(null));
  }

  clickCreate() {
    cy.get('body').then(($body) => {
      const overlays = $body.find('.intercom-launcher, .chat-widget, .sc-feedback-button, .cy-chat, #onfido-mount, .support-widget');
      if (overlays && overlays.length) cy.wrap(overlays).invoke('remove');
    });

    return cy.contains('button', /^Create$/i, { timeout: 10000 }).should('exist').then(($btn) => {
      cy.wrap($btn).scrollIntoView({ offset: { top: -120, left: 0 } });
      return cy.wrap($btn).click({ force: true }).then(() => cy.wait(400));
    });
  }

  // Assert the role was created
  assertRoleCreated(title) {
    cy.contains(/Role Created Successfully/i, { timeout: 10000 }).should('be.visible');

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