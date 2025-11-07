class AccessGroupPage {
  visit() {
    cy.visit('/dashboard/access-control/access-groups');
  }

  constructor() {
    // stable inputs
    this.nameInput = 'input[data-id="name-input"]';
    this.descriptionInput = 'textarea[data-id="description-input"]';

    // stable selectors (priority order) for the react-select control wrapper
    this.groupControlSelectors = [
      '[data-id="accessGroup-input"]',
      '[data-testid="accessGroup-control"]',
      'div[role="combobox"]'
    ];

    // access-points control selectors (prioritized)
    this.accessPointsControlSelectors = [
      'div.css-fqxcgf-control',                        
      'input[aria-controls^="react-select"]',          
      'input[id^="react-select"][id$="-input"]',       
      'div.css-1g5rk0c',                               
      '[data-testid="accessPoints-control"]',         
      '[data-id="accessPoints-input"]',                
      'div[role="combobox"]'                           
    ];

    // hidden inputs used as additional fallback / validation
    this.groupTypeHidden = 'input[name="accessGroupType"]';
    this.accessPointsHidden = 'input[name="accessPointsIds"]';

    // buttons
    this.saveButton = 'button[data-id="createAndEditAccessGroupModal-save-button"]';
    this.cancelButton = 'button[data-id="createAndEditAccessGroupModal-cancel-button"]';

    // modal
    this.modalBody = 'div._modalBody_1aazl_18';
  }

  waitForModal() {
    cy.get(this.modalBody, { timeout: 10000 }).should('be.visible');
  }

  setName(name) {
    cy.get(this.nameInput, { timeout: 5000 }).clear().type(name);
  }

  setDescription(text) {
    cy.get(this.descriptionInput, { timeout: 5000 }).clear().type(text);
  }

  // Find a control element inside modal or globally using selectors
  _findControlElement(selectors = []) {
    const modalEl = Cypress.$(this.modalBody);
    for (const sel of selectors) {
      const found = modalEl.find(sel);
      if (found && found.length) return Cypress.$(found.first());
    }
    for (const sel of selectors) {
      const found = Cypress.$(sel);
      if (found && found.length) return Cypress.$(found.first());
    }
    return null;
  }

  // Open a control found by selectors with multiple fallback strategies
  openSelectBySelectors(selectors = []) {
    const $control = this._findControlElement(selectors);

    if ($control && $control.length) {
      return cy.wrap($control).click({ force: true }).then(() => {
        return cy.wait(150).then(() => {
          if (Cypress.$('div[role="listbox"]').length) return;
          const $indicator = $control.find('.css-18p2xnz-indicatorContainer, .css-1axezmx, .indicatorContainer');
          if ($indicator && $indicator.length) {
            return cy.wrap($indicator.first()).click({ force: true }).then(() => cy.wait(150));
          }
          return cy.wrap($control).trigger('mousedown', { force: true }).then(() => cy.wait(150));
        });
      }).then(() => {
        // final fallback: focus the inner combobox and press ArrowDown
        return cy.wrap($control).within(() => {
          const $input = $control.find('input[role="combobox"], input[id^="react-select"]');
          if ($input && $input.length) {
            return cy.wrap($input.first()).focus().type('{downarrow}', { force: true }).then(() => cy.wait(150));
          }
          return;
        });
      });
    }

    // fallback: use hidden input to find control
    return this.openSelectByHiddenInput(this.groupTypeHidden);
  }

  // Open a control located by the visible label text
  openSelectByLabel(labelText) {
    return cy
      .contains(`${this.modalBody} label`, labelText, { timeout: 8000 })
      .should('be.visible')
      .then(($label) => {
        const $parent = $label.parent();
        // determine which control selectors to use
        const controlSelectors = /add access/i.test(labelText) ? this.accessPointsControlSelectors : this.groupControlSelectors;

        // find sibling container that holds the control
        let $control = $parent.siblings().find(controlSelectors.join(',')).first();
        if (!$control || !$control.length) {
          // try searching upward then within the row
          const $row = $parent.closest('div');
          $control = $row.find(controlSelectors.join(',')).first();
        }

        if ($control && $control.length) {
          return cy.wrap($control).click({ force: true }).then(() => cy.wait(150)).then(() => {
            // if click didn't produce listbox, try indicator or arrow fallback
            if (!Cypress.$('div[role="listbox"]').length) {
              const $indicator = $control.find('.css-18p2xnz-indicatorContainer, .css-1axezmx, .indicatorContainer');
              if ($indicator && $indicator.length) {
                return cy.wrap($indicator.first()).click({ force: true }).then(() => cy.wait(150));
              }
              const $input = $control.find('input[role="combobox"], input[id^="react-select"]');
              if ($input && $input.length) {
                return cy.wrap($input.first()).focus().type('{downarrow}', { force: true }).then(() => cy.wait(150));
              }
              return cy.wrap($control).trigger('mousedown', { force: true }).then(() => cy.wait(150));
            }
            return;
          });
        }

        // final fallback: click a generic control inside modal
        const modalControl = Cypress.$(`${this.modalBody} ${this.groupControlSelectors.join(',')}`);
        if (modalControl && modalControl.length) {
          return cy.wrap(modalControl.first()).click({ force: true }).then(() => cy.wait(150)).then(() =>
            cy.get('body').find('div[role="listbox"]', { timeout: 8000 }).should('be.visible')
          );
        }

        throw new Error(`openSelectByLabel: could not find select control for label "${labelText}"`);
      })
      //.then(() => cy.get('body').find('div[role="combobox"]', { timeout: 8000 }).should('be.visible'));
  }

  // Fallback helper: open using a hidden input (walk ancestors)
  openSelectByHiddenInput(hiddenInputSelector) {
    return cy.get(hiddenInputSelector, { timeout: 8000 }).then(($hidden) => {
      let $ancestor = $hidden;
      let found = null;
      for (let i = 0; i < 6; i++) {
        $ancestor = $ancestor.parent();
        if (!$ancestor || !$ancestor.length) break;
        const combo = $ancestor.find('input[role="combobox"], input[id^="react-select"], .css-uu4ck3-control, .react-select__control');
        if (combo && combo.length) {
          found = combo.first();
          break;
        }
      }

      if (found) {
        return cy.wrap(found).click({ force: true }).then(() => cy.wait(150));
      }

      return cy.wrap($hidden).prev().click({ force: true }).then(() => cy.wait(150));
    }).then(() => {
      if (!Cypress.$('div[role="listbox"]').length) {
        throw new Error('openSelectByHiddenInput: no listbox appeared after clicking fallback control');
      }
    });
  }

  // Select option from the listbox associated with the currently focused combobox (aria-controls),
  // falling back to the most recently opened listbox.
  selectOptionFromList(optionText) {
    const normalized = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();

    // Wait briefly so focus/aria-controls have time to settle
    return cy.wait(100).then(() => {
      // Try to find focused combobox input and its aria-controls
      return cy.focused().then(($focused) => {
        const ariaControls = $focused && $focused.attr ? $focused.attr('aria-controls') : null;

        if (ariaControls) {
          // Target the specific listbox referenced by aria-controls
          return cy.get(`#${ariaControls}`, { timeout: 8000 })
            .should('be.visible')
            .within(() => {
              // try fuzzy match first
              cy.get('[role="option"]', { timeout: 5000 }).then(($opts) => {
                const match = Array.from($opts).find((o) => normalized(o.innerText).includes(normalized(optionText)));
                if (match) {
                  return cy.wrap(match).click({ force: true });
                }
                // fallback: try contains which is case-insensitive for Cypress
                return cy.contains('[role="option"]', optionText, { matchCase: false }).click({ force: true });
              });
            });
        }

        // Fallback: use the last opened listbox
        return cy.get('body').find('div[role="listbox"]', { timeout: 8000 }).last().within(() => {
          // fuzzy first, then contains
          cy.get('[role="option"]', { timeout: 5000 }).then(($opts) => {
            const match = Array.from($opts).find((o) => normalized(o.innerText).includes(normalized(optionText)));
            if (match) {
              return cy.wrap(match).click({ force: true });
            }
            return cy.contains('[role="option"]', optionText, { matchCase: false }).click({ force: true });
          });
        });
      });
    });
  }

  // Select Group Type by option text
  selectGroupType(optionText) {
    // open using selectors
    return this.openSelectBySelectors(this.groupControlSelectors)
      .then(() => this.selectOptionFromList(optionText))
      .then(() => cy.get(this.groupTypeHidden, { timeout: 5000 }).invoke('val').should('not.be.empty'));
  }

  selectAccessPoints(optionTexts) {
    const items = Array.isArray(optionTexts) ? optionTexts : [optionTexts];
    let chain = cy.wrap(null);

    items.forEach((text) => {
      // open access points control by label
      chain = chain
        .then(() => this.openSelectByLabel('Add Access Points'))
        .then(() => this.selectOptionFromList(text))
        .then(() => cy.get(this.accessPointsHidden, { timeout: 5000 }).invoke('val').should('not.be.empty'));
    });

    return chain;
  }

  clickSave() {
    cy.get(this.saveButton, { timeout: 5000 }).should('be.visible').click({ force: true });
  }

  clickCancel() {
    cy.get(this.cancelButton, { timeout: 5000 }).should('be.visible').click({ force: true });
  }

  expectValidationMessage(text) {
    cy.contains(text, { timeout: 5000 }).should('be.visible');
  }

  expectModalClosed() {
    cy.get(this.modalBody, { timeout: 10000 }).should('not.exist');
  }
}

export default new AccessGroupPage();

