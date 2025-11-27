

class AddResidentPage {
  visit() {
    return cy.visit('/dashboard/oversight/add-new-resident');
  }

  // Text inputs
  setFirstName(v) {
    return cy.get('input[name="firstName"]', { timeout: 8000 }).clear().type(v, { force: true });
  }
  setLastName(v) {
    return cy.get('input[name="lastName"]').clear().type(v, { force: true });
  }
  setEmail(v) {
    return cy.get('input[name="residentEmail"]').clear().type(v, { force: true });
  }
  setPhone(v) {
    return cy.get('input[name="residentPhoneNumber"]').clear().type(v, { force: true });
  }
  setEmergencyNumber(v) {
    return cy.get('input[name="emergencyNumber"]').clear().type(v, { force: true });
  }


  // To select an option from a react-select dropdown by input id
  openAndPickByInputId(inputId, optionText) {
    const optionSelector = '[role="option"], .css-1mh4js5-option, .css-15vqh31-option, li, .ant-select-item';

    // 
    if (inputId === 'react-select-5-input') {
      return cy.get(`#${inputId}`, { timeout: 10000 })
        .should('exist')
        .click({ force: true })
        .wait(200) // wait for the portal to display
        .then(() => {
          return cy.document({ log: false }).then((doc) => {
            // Collect candidates
            const candidates = Array.from(
              doc.querySelectorAll('[id^="react-select-"][id*="-option-"], div[role="option"], [role="option"]')
            );

            if (!candidates.length) {
              throw new Error('No rendered option nodes found for Street after opening the dropdown. Please pause and paste the listbox outerHTML for debugging.');
            }

            // If optionText is provided, try to match text.
            let chosen = null;
            if (optionText) {
              const lower = String(optionText).trim().toLowerCase();
              chosen = candidates.find((el) => {
                try {
                  if (!el.isConnected) return false;
                  const text = (el.textContent || '').trim().toLowerCase();
                  if (!text.includes(lower)) return false;
                  const rect = el.getBoundingClientRect();
                  return rect.width > 0 && rect.height > 0;
                } catch (e) {
                  return false;
                }
              });
            }

            // 
            if (!chosen) {
              chosen = candidates.find((el) => {
                try {
                  if (!el.isConnected) return false;
                  const rect = el.getBoundingClientRect();
                  return rect.width > 0 && rect.height > 0;
                } catch (e) {
                  return false;
                }
              });
            }

            if (!chosen) {
              throw new Error('No actually-rendered (layout-visible) option node found for Street. Paste listbox outerHTML for debugging.');
            }

            // 
            return cy.wrap(chosen, { log: false })
              .scrollIntoView()
              .trigger('mousedown', { which: 1 })
              .click({ force: true })
              .then(() => cy.wait(300));
          });
        });
    }

    // 
    return cy.get(`#${inputId}`, { timeout: 10000 })
      .should('exist')
      .click({ force: true })
      .invoke('attr', 'aria-controls')
      .then((listboxId) => {
        // Try to find the listbox node
        return cy.document({ log: false }).then((doc) => {
          let box = null;
          if (listboxId) {
            const el = doc.getElementById(listboxId);
            if (el && el.offsetParent !== null) box = el;
          }
          if (!box) {
            box = doc.querySelector('div[role="listbox"], div.css-3x2l2h-menu, div.css-3x12h-menu, div.css-19tg8c4');
            if (box && box.offsetParent === null) box = null;
          }
          if (!box) {
            const renderedOpt = doc.querySelector('[id^="react-select-"][id*="-option-"]');
            if (renderedOpt && renderedOpt.id) {
              const prefix = renderedOpt.id.replace(/-option-\d+$/, '');
              const computedId = `${prefix}-listbox`;
              const computedBox = doc.getElementById(computedId);
              if (computedBox && computedBox.offsetParent !== null) box = computedBox;
            }
          }
          if (!box) {
            // final fallback: any option parent that appears to be visible
            const anyOpt = doc.querySelector(optionSelector);
            if (anyOpt && anyOpt.offsetParent !== null) box = anyOpt.parentElement || anyOpt;
          }

          if (!box) {
            throw new Error(`No visible dropdown listbox/menu found after opening input "#${inputId}". Please paste the listbox outerHTML for debugging.`);
          }

          // Within the box, find the option node(s) and pick either by text or first rendered option
          return cy.wrap(box, { log: false }).within(() => {
            if (optionText) {
              // find option by text
              return cy.get(optionSelector, { timeout: 6000 })
                .then(($opts) => {
                  const matches = Array.from($opts).map((el) => el).filter((el) => {
                    try {
                      if (!el.isConnected) return false;
                      const text = (el.textContent || '').trim().toLowerCase();
                      if (!text.includes(String(optionText).trim().toLowerCase())) return false;
                      const rect = el.getBoundingClientRect();
                      return rect.width > 0 && rect.height > 0;
                    } catch (e) {
                      return false;
                    }
                  });
                  if (!matches.length) {
                    throw new Error(`No visible option matching "${optionText}" found for input "#${inputId}".`);
                  }
                  return cy.wrap(matches[0]).scrollIntoView().trigger('mousedown', { which: 1 }).click({ force: true }).then(() => cy.wait(300));
                });
            }

            // To pick the first
            return cy.get(optionSelector, { timeout: 6000 })
              .then(($opts) => {
                const node = Array.from($opts).find((el) => {
                  try {
                    if (!el.isConnected) return false;
                    const rect = el.getBoundingClientRect();
                    return rect.width > 0 && rect.height > 0;
                  } catch (e) {
                    return false;
                  }
                });
                if (!node) {
                  throw new Error(`No layout-visible options found inside the listbox for input "#${inputId}".`);
                }
                return cy.wrap(node).scrollIntoView().trigger('mousedown', { which: 1 }).click({ force: true }).then(() => cy.wait(300));
              });
          });
        });
      });
  }

  // To open and pick by label regex
  openAndPick(labelRx, optionText = undefined) {
    return cy.contains('label', labelRx, { timeout: 7000 }).then(($label) => {
      const $input = Cypress.$($label).parent().find('input[id^="react-select-"]');
      if ($input && $input.length && $input.attr('id')) {
        return this.openAndPickByInputId($input.attr('id'), optionText);
      }
      // fallback: click caret and pick visible option globally
      cy.wrap($label).parent().find('svg.css-8mmkcg, [role="button"]').filter(':visible').first().click({ force: true });
      return cy.get('[role="option"]', { timeout: 10000 }).then(($opts) => {
        const node = Array.from($opts).find((el) => {
          try {
            if (!el.isConnected) return false;
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          } catch (e) {
            return false;
          }
        });
        if (!node) {
          throw new Error('No layout-visible global options found when falling back in openAndPick.');
        }
        return cy.wrap(node).click({ force: true }).then(() => cy.wait(300));
      });
    });
  }

  clickAddResident() {
    return cy.get('button[data-id="addResident-submit-button"]', { timeout: 7000 }).scrollIntoView().click({ force: true });
  }
}

export default new AddResidentPage();