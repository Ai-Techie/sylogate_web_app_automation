// support/pageObjectModel/staffPage.js
// Staff POM — focused fix: open each select only when it's its turn, and open it by
// clicking the visible indicator first, then input (force-click) if needed.
// Sequence in fillStaffForm strictly follows: Email -> First -> Last -> Gender -> Phone -> Role -> Access -> Create

class StaffPage {
  visitStaffManagement() {
    return cy.visit('https://sylogate-estate-app-development.netlify.app/dashboard/estate-management/staff-management?tab=estate-staff');
  }

  clickAddStaff() {
    return cy.get('button[data-id="staff-management-estate-staff-add-staff-button"]', { timeout: 8000 })
      .should('exist')
      .click({ force: true });
  }

  // Robust select using wrapper data-id; click indicator if visible, else force-click input, else wrapper.
  // Then wait for listbox (aria-controls or visible listbox) and select optionText or first option.
  selectOptionByDataId(dataId, optionText = undefined) {
    const optionRole = '[role="option"], div[id^="react-select-"][id*="-option-"]';
    const wrapperSel = `[data-id="${dataId}"]`;
    const hiddenSel = `${wrapperSel} input[type="hidden"]`;

    return cy.get(wrapperSel, { timeout: 8000 })
      .should('exist')
      .scrollIntoView({ offset: { top: -100, left: 0 } })
      .then(($wrap) => {
        // Try clicking visible indicator/chevron first (most reliable visually)
        const $indicator = Cypress.$($wrap).find('.css-1n0b6fi-indicatorContainer, .css-8mmkcg').filter(':visible').first();

        // Find input node even if not visible
        const $input = Cypress.$($wrap).find('input[id^="react-select-"]').first();

        const open = () => {
          if ($indicator && $indicator.length) {
            return cy.wrap($indicator).click({ force: true }).then(() => $input.attr ? $input.attr('id') : null);
          }
          if ($input && $input.length && $input.attr('id')) {
            // Force click input if indicator isn't available/visible
            const inputId = $input.attr('id');
            return cy.get(`#${inputId}`, { timeout: 5000 }).click({ force: true }).then(() => inputId);
          }
          // final fallback: click the wrapper
          return cy.wrap($wrap).click({ force: true }).then(() => ($input && $input.attr ? $input.attr('id') : null));
        };

        return open().then((maybeInputId) => {
          // Wait a short moment for portal to render
          cy.wait(150);

          // 1) Use aria-controls from the input if present to find the listbox id
          if (maybeInputId) {
            return cy.get(`#${maybeInputId}`, { timeout: 5000 })
              .invoke('attr', 'aria-controls')
              .then((listboxId) => {
                if (listboxId) {
                  const listboxSel = `#${listboxId}`;
                  // Wait for listbox to appear and pick option inside it
                  return cy.get(listboxSel, { timeout: 7000 }).should('exist').should('be.visible').within(() => {
                    if (optionText) {
                      cy.contains(optionRole, optionText, { matchCase: false, timeout: 7000 }).first().scrollIntoView().click({ force: true });
                    } else {
                      cy.get(optionRole, { timeout: 7000 }).first().scrollIntoView().click({ force: true });
                    }
                  }).then(() => {
                    // confirm hidden input has value
                    return cy.get(hiddenSel, { timeout: 5000 }).should(($h) => {
                      const val = $h.val ? $h.val() : ($h.attr ? $h.attr('value') : '');
                      expect(String(val || '').trim()).to.not.equal('');
                    });
                  });
                }
                // fallback to finding any visible listbox
                return cy.get('div[role="listbox"], div[id^="react-select-"][id$="-listbox"]', { timeout: 7000 })
                  .filter(':visible')
                  .first()
                  .then(($lb) => {
                    if (!$lb || !$lb.length) throw new Error('No visible listbox found after opening select');
                    if (optionText) {
                      cy.wrap($lb).contains(optionRole, optionText, { matchCase: false, timeout: 7000 }).first().scrollIntoView().click({ force: true });
                    } else {
                      cy.wrap($lb).find(optionRole).first().scrollIntoView().click({ force: true });
                    }
                    return cy.get(hiddenSel, { timeout: 5000 }).should(($h) => {
                      const val = $h.val ? $h.val() : ($h.attr ? $h.attr('value') : '');
                      expect(String(val || '').trim()).to.not.equal('');
                    });
                  });
              });
          }

          // If we couldn't get input id, try global listbox, then throw
          return cy.get('div[role="listbox"], div[id^="react-select-"][id$="-listbox"]', { timeout: 7000 })
            .filter(':visible')
            .first()
            .then(($lb) => {
              if (!$lb || !$lb.length) throw new Error('No visible listbox found after opening select (no input id)');
              if (optionText) {
                cy.wrap($lb).contains(optionRole, optionText, { matchCase: false, timeout: 7000 }).first().scrollIntoView().click({ force: true });
              } else {
                cy.wrap($lb).find(optionRole).first().scrollIntoView().click({ force: true });
              }
              return cy.get(hiddenSel, { timeout: 5000 }).should(($h) => {
                const val = $h.val ? $h.val() : ($h.attr ? $h.attr('value') : '');
                expect(String(val || '').trim()).to.not.equal('');
              });
            });
        });
      })
      .then(() => cy.wait(150));
  }

  // fill form in exact order requested:
  // Staff Email -> First Name -> Last Name -> Select Gender -> Phone Number -> Select Role -> Access Method
  // Pass genderText/roleText null to pick the first option; pass a string to select that option.
  fillStaffForm({ email, firstName, lastName, genderText = null, phoneNumber, roleText = null, accessMethod = 'PHONE_NUMBER' }) {
    if (email) {
      cy.get('input[name="emailAddress"], input[data-id="emailAddress-input"]', { timeout: 5000 })
        .should('exist').clear().type(email, { force: true });
    }

    if (firstName) {
      cy.get('input[name="firstName"]', { timeout: 5000 })
        .should('exist').clear().type(firstName, { force: true });
    }

    if (lastName) {
      cy.get('input[name="lastName"]', { timeout: 5000 })
        .should('exist').clear().type(lastName, { force: true });
    }

    // Select Gender (now)
    if (genderText !== undefined) {
      this.selectOptionByDataId('gender-input', genderText);
    }

    // Phone Number (after gender)
    if (phoneNumber) {
      cy.get('input[name="phoneNumber"], input[data-id="phoneNumber-input"]', { timeout: 5000 })
        .should('exist').clear().type(phoneNumber, { force: true });
    }

    // Select Role (after phone)
    if (roleText !== undefined) {
      this.selectOptionByDataId('role-input', roleText);
    }

    // Access Method (after role)
    if (accessMethod) {
      cy.get(`input[name="accessMethod"][value="${accessMethod}"]`, { timeout: 5000 })
        .should('exist').check({ force: true });
    }

    return cy.wait(200);
  }

  clickCreate() {
    return cy.contains('button', /^Create$/i, { timeout: 8000 }).filter(':visible').last().click({ force: true });
  }

  assertStaffCreated() {
    return cy.contains(/Staff created successfully/i, { timeout: 10000 }).should('be.visible');
  }

  assertStaffInList({ email, phone }) {
    this.visitStaffManagement();
    if (email) cy.contains(email, { timeout: 10000 }).should('exist');
    else if (phone) cy.contains(phone, { timeout: 10000 }).should('exist');
    return cy.wait(100);
  }
}

export default new StaffPage();