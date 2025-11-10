class ResidentsListPage {
  // Click the first resident table row to open its detail view.
  goToFirstResidentDetails() {
    // Row selector from provided outerHTML: tr.h-12.cursor-pointer...
    return cy.get('table tbody tr.h-12.cursor-pointer', { timeout: 20000 }).first().scrollIntoView().click({ force: true }).then(() => {
      // wait for detail page header to render (uses "Residents / <Name>" breadcrumb)
      return cy.contains(/Residents\s*\/\s*/, { timeout: 30000 }).should('be.visible');
    });
  }

  openFirstRowActionMenu() {
    return cy.get('table tbody tr.h-12.cursor-pointer', { timeout: 10000 }).first()
      .find('button.szh-menu-button', { timeout: 5000 }).first().scrollIntoView().click({ force: true })
      .then(() => {
        // small wait to allow the menu to render and be visible to Cypress
        return cy.get('li.szh-menu__item', { timeout: 5000 }).should('be.visible');
      });
  }

  // Click a menu item in the opened row menu by its visible text (eg. "Deactivate Resident", "Delete Resident")
   selectRowMenuItem(menuText) {
    const fallbackVariants = (t) => {
      // If user passes 'Deactivate Resident' we also want to handle 'Activate Resident' (and short variants)
      const lower = (t || '').toLowerCase();
      if (lower.includes('deactiv') || lower.includes('disable')) {
        return [t, 'Deactivate Resident', 'Deactivate', 'Disable Resident', 'Disable', 'Activate Resident', 'Activate'];
      }
      if (lower.includes('activ') || lower.includes('enable')) {
        return [t, 'Activate Resident', 'Activate', 'Enable Resident', 'Enable', 'Deactivate Resident', 'Deactivate'];
      }
      // default fallback: try the exact text, then common verbs
      return [t, 'Activate Resident', 'Deactivate Resident', 'Delete Resident', 'Delete'];
    };

    const candidates = fallbackVariants(menuText);

    // Find visible menu items and attempt to click the first matching candidate
    return cy.get('li.szh-menu__item', { timeout: 5000 }).filter(':visible').then(($items) => {
      const textList = [];
      $items.each((i, el) => textList.push({ el, text: (el.textContent || '').trim() }));

      // try to find and click a matching item for each candidate string in order
      for (const candidate of candidates) {
        if (!candidate) continue;
        const lowerCandidate = candidate.toLowerCase();
        const match = textList.find(t => t.text.toLowerCase().includes(lowerCandidate));
        if (match) {
          // Click the matched native element via Cypress
          return cy.wrap(match.el).scrollIntoView().click({ force: true });
        }
      }

      // Final fallback: use contains to find any visible menu item by the original text
      return cy.contains('li.szh-menu__item', new RegExp(menuText, 'i'), { timeout: 2000 }).click({ force: true });
    });
  }

  // Get the email text for the first row (to be used for assert deletion)
  getFirstRowEmail() {
    return cy.get('table tbody tr.h-12.cursor-pointer', { timeout: 5000 }).first().find('td').eq(4).invoke('text').then((t) => t.trim());
  }

  // Assert the table does not contain the provided email anymore
  assertRowWithEmailNotPresent(email) {
    return cy.get('table tbody', { timeout: 10000 }).should(($tbody) => {
      const found = $tbody.text().includes(email);
      if (found) {
        throw new Error(`Expected email "${email}" to be removed from table but it is still present.`);
      }
    });
  }

  // Returns the Enable / Disable resident button on the detail page.
  getEnableDisableButton() {
    return cy.get('body', { timeout: 5000 }).then(($body) => {
      // Prefer searching for the button text directly in DOM
      const btn = $body.find('button').filter((i, el) => /Disable Resident|Enable Resident/i.test((el.textContent || '').trim())).first();
      if (btn && btn.length) {
        return cy.wrap(btn);
      }
      // Fallback: Cypress contains (chainable)
      return cy.contains('button', /Disable Resident|Enable Resident/i, { timeout: 5000 });
    });
  }

  // Get the confirmation modal text element
  getConfirmModalText() {
    return cy.get('body', { timeout: 5000 }).then(($body) => {
      const found = $body.find('p.font-ibm.text-xl.font-medium.text-text-heading').filter(':visible').first();
      if (found && found.length) {
        return cy.wrap(found);
      }
      // fallback: search by text in any paragraph
      return cy.contains('p', /Do you want to (enable|disable) this Resident\?/i, { timeout: 5000 });
    });
  }

  // Confirm action in modal by clicking button with exact visible text "Enable" or "Disable"
  confirmAction(actionText) {
    // Locate the modal paragraph first, then scope to the modal container to find the action button
    return this.getConfirmModalText().then(($p) => {
      const $modalContainer = $p.closest('div').parents().filter((i, el) => {
        return Cypress.$(el).find('button').filter((j, btn) => {
          const t = (btn.textContent || '').trim();
          return new RegExp(`^\\s*${actionText}\\s*$`, 'i').test(t);
        }).length > 0;
      }).first();

      if ($modalContainer && $modalContainer.length) {
        // Use cy.wrap on the container then find and click the action button
        return cy.wrap($modalContainer).within(() => {
          cy.contains('button', new RegExp(`^\\s*${actionText}\\s*$`, 'i')).scrollIntoView().click({ force: true });
        });
      }
      return cy.contains('button', new RegExp(`^\\s*${actionText}\\s*$`, 'i'), { timeout: 5000 }).scrollIntoView().click({ force: true });
    });
  }

  // Click Cancel in confirmation modal
  cancelConfirm() {
    return this.getConfirmModalText().then(($p) => {
      const $modalContainer = $p.closest('div').parents().filter((i, el) => {
        return Cypress.$(el).find('button').filter((j, btn) => {
          const t = (btn.textContent || '').trim();
          return /^Cancel$/i.test(t);
        }).length > 0;
      }).first();

      if ($modalContainer && $modalContainer.length) {
        return cy.wrap($modalContainer).within(() => {
          cy.contains('button', /^Cancel$/i).scrollIntoView().click({ force: true });
        });
      }

      return cy.contains('button', /^Cancel$/i, { timeout: 5000 }).click({ force: true });
    });
  }

  // Validate the success toast message that appears after enabling/disabling
  validateSuccessToast(rx) {
    //  shows toast - "Resident Account Disabled Successfully" or "Resident Account Enabled Successfully"
    return cy.contains(rx, { timeout: 10000 }).should('be.visible');
  }

   // Click the Edit button to activate edit mode
  activateEditMode() {
    return cy.get('button[data-id="edit-resident-activate-edit-button"]', { timeout: 5000 }).should('be.visible').scrollIntoView().click({ force: true });
  }

  // Fill selected editable fields
  fillEditFields({ firstName, lastName, email } = {}) {
    if (firstName !== undefined) {
      cy.get('input[name="firstName"]', { timeout: 5000 }).should('exist').clear({ force: true }).type(firstName, { force: true });
    }
    if (lastName !== undefined) {
      cy.get('input[name="lastName"]', { timeout: 5000 }).should('exist').clear({ force: true }).type(lastName, { force: true });
    }
    // if (email !== undefined) {
    //   cy.get('input[name="residentEmail"]', { timeout: 5000 }).should('exist').clear({ force: true }).type(email, { force: true });
    // }
    return cy.wrap(null);
  }

  // Click Save (submit) in edit mode
  saveEdit() {
    return cy.get('button[data-id="edit-resident-submit-button"]', { timeout: 5000 }).should('be.visible').scrollIntoView().click({ force: true });
  }

  // Click Cancel in edit mode
  cancelEdit() {
    return cy.get('button[data-id="edit-resident-cancel-edit-button"]', { timeout: 5000 }).should('be.visible').scrollIntoView().click({ force: true });
  }

    allowAppAccessContainer() {
    return cy.contains('p, h3, div', /Allow App Access/i, { timeout: 5000 }).then(($label) => {
      // walk up ancestors until we find an ancestor containing an input[type="checkbox"]
      const $ancestors = $label.parents();
      for (let i = 0; i < $ancestors.length; i++) {
        const el = $ancestors[i];
        if (Cypress.$(el).find('input[type="checkbox"]').length > 0) {
          return cy.wrap(el);
        }
      }
      // fallback: wrap body so subsequent commands fail with useful message
      return cy.wrap(document.body);
    });
  }

  // Returns the checkbox input element for the Allow App Access toggle scoped to the Allow App Access container
  allowAppAccessCheckbox() {
    return this.allowAppAccessContainer().find('input[type="checkbox"]', { timeout: 5000 });
  }

  // Returns the clickable slider element (span) for the toggle scoped to the Allow App Access container
  allowAppAccessSlider() {
    return this.allowAppAccessContainer().find('span.slider, span[class*="slider"]', { timeout: 5000 });
  }

  // Returns a chainable resolving to boolean (true if checked)
  isAllowAppAccessEnabled() {
    return this.allowAppAccessCheckbox().then(($cb) => {
      // Use prop explicitly to get boolean
      return Cypress.$($cb).prop('checked');
    });
  }

  // Set the toggle to a desired boolean state (true = enabled, false = disabled)
  // Uses the container-scoped slider click so the click lands on the correct control.
  setAllowAppAccess(desiredState) {
    return this.isAllowAppAccessEnabled().then((current) => {
      if (current !== !!desiredState) {
        // click the slider inside the Allow App Access container
        return this.allowAppAccessSlider().first().scrollIntoView().click({ force: true }).then(() => {
          // assert the input reflects the desired state (with retry)
          return this.allowAppAccessCheckbox().should('have.prop', 'checked', !!desiredState);
        });
      }
      return cy.wrap(null);
    });
  }
}

export default new ResidentsListPage();