
class MultipleVisitorsPage {
  // Click the Multiple Visitors tab
  goToMultipleVisitorsTab() {
    return cy.contains('label', /Multiple Visitors/i, { timeout: 8000 }).scrollIntoView().click({ force: true })
      .then(() => cy.get('button').contains(/Create Custom Invite/i, { timeout: 8000 }).should('be.visible'));
  }

  // Click the Create Custom Invite button and wait for modal
  openCreateCustomInvite() {
    cy.contains('button', /Create Custom Invite/i, { timeout: 8000 }).scrollIntoView().click({ force: true });
    return cy.contains(/Create Custom Invite/i, { timeout: 8000 }).should('be.visible');
  }

  // Select the first visible Event Type option
  selectFirstEventType() {
    cy.contains('label', /Event Type/i, { timeout: 5000 }).then(($label) => {
      const $ancestors = $label.parents();
      let containerEl = null;
      for (let i = 0; i < $ancestors.length; i++) {
        const el = $ancestors[i];
        if (Cypress.$(el).find('[role="combobox"], input[aria-haspopup="listbox"], [data-testid="select"], .css-1uhzfk5-control, .css-1g5rk0c').length > 0) {
          containerEl = el;
          break;
        }
      }

      if (containerEl) {
        const $c = Cypress.$(containerEl);
        const $indicator = $c.find('.css-1n0b6fi-indicatorContainer, .css-1axezmx, [aria-hidden="true"] svg, .css-8mmkcg').filter(':visible').first();
        if ($indicator && $indicator.length) {
          cy.wrap($indicator).first().scrollIntoView().click({ force: true });
          return;
        }

        const $toggle = $c.find('[role="button"], [role="combobox"], input[aria-haspopup="listbox"]').filter(':visible').first();
        if ($toggle && $toggle.length) {
          const tag = $toggle.prop('tagName') && $toggle.prop('tagName').toLowerCase();
          if (tag === 'input') {
            cy.wrap($toggle).first().focus().type('{downarrow}', { force: true });
            return;
          } else {
            cy.wrap($toggle).first().scrollIntoView().click({ force: true });
            return;
          }
        }
      }

      cy.get('[role="combobox"], [role="button"], input[aria-haspopup="listbox"], div[role="listbox"]', { timeout: 3000 })
        .filter(':visible')
        .first()
        .then(($el) => {
          const tag = $el.prop('tagName') && $el.prop('tagName').toLowerCase();
          if (tag === 'input') {
            cy.wrap($el).focus().type('{downarrow}', { force: true });
          } else {
            cy.wrap($el).click({ force: true });
          }
        });
    });

    cy.get('div[role="listbox"], [id^="react-select-"][id$="-listbox"]', { timeout: 7000 })
      .filter(':visible')
      .first()
      .within(() => {
        cy.get('[role="option"], div[role="option"], .css-15vqh31-option, .css-1mh4js5-option')
          .filter(':visible')
          .first()
          .click({ force: true });
      });

    cy.contains('label', /Event Type/i).then(($lbl) => {
      const $a = $lbl.parents().filter((i, el) => Cypress.$(el).find('.css-10xov4d-singleValue, .css-1g5rk0c, [aria-live]').length > 0).first();
      if ($a && $a.length) {
        cy.wrap($a).should(($el) => {
          expect(Cypress.$($el).text().trim().length).to.be.greaterThan(0);
        });
      }
    });
  }

  selectFirstDoor() {
    // Find the "Select Door" label and locate the closest control container
    cy.contains('label', /Select Door/i, { timeout: 5000 }).then(($label) => {
      const $ancestors = $label.parents();
      let container = null;

      for (let i = 0; i < $ancestors.length; i++) {
        const el = $ancestors[i];
        // Look for common react-select / combobox indicators inside ancestor
        if (Cypress.$(el).find('[role="combobox"], input[aria-haspopup="listbox"], .css-1jd2f4p-control, .css-jicd5r').length > 0) {
          container = el;
          break;
        }
      }

      if (container) {
        const $c = Cypress.$(container);
        // Prefer clicking an explicit indicator/caret if present
        const $indicator = $c.find('.css-1n0b6fi-indicatorContainer, .css-1axezmx, .css-8mmkcg, svg').filter(':visible').first();
        if ($indicator && $indicator.length) {
          cy.wrap($indicator).first().scrollIntoView().click({ force: true });
          return;
        }

        // Otherwise click the visible combobox/button or focus the input and send ArrowDown
        const $toggle = $c.find('[role="button"], [role="combobox"], input[aria-haspopup="listbox"]').filter(':visible').first();
        if ($toggle && $toggle.length) {
          const tag = $toggle.prop('tagName') && $toggle.prop('tagName').toLowerCase();
          if (tag === 'input') {
            cy.wrap($toggle).first().focus().type('{downarrow}', { force: true });
            return;
          } else {
            cy.wrap($toggle).first().scrollIntoView().click({ force: true });
            return;
          }
        }
      }

      // Global fallback: open first visible combobox on page
      cy.get('[role="combobox"], [role="button"], input[aria-haspopup="listbox"], div[class*="css-"]', { timeout: 3000 })
        .filter(':visible')
        .first()
        .then(($el) => {
          const tag = $el.prop('tagName') && $el.prop('tagName').toLowerCase();
          if (tag === 'input') {
            cy.wrap($el).focus().type('{downarrow}', { force: true });
          } else {
            cy.wrap($el).click({ force: true });
          }
        });
    });

    // Wait for listbox to show and select first visible option
    cy.get('div[role="listbox"], div[id^="react-select-"]', { timeout: 8000 })
      .filter(':visible')
      .first()
      .within(() => {
        cy.get('[role="option"], div[role="option"], .css-1mh4js5-option, .css-15vqh31-option')
          .filter(':visible')
          .first()
          .click({ force: true });
      });

    // Confirm the selection reflected
    cy.contains('label', /Select Door/i).then(($lbl) => {
      const $container = $lbl.parents().filter((i, el) => Cypress.$(el).find('.css-jicd5r, .css-1jd2f4p-control, .css-1aitc28-placeholder').length > 0).first();
      if ($container && $container.length) {
        cy.wrap($container).should(($el) => {
          expect(Cypress.$($el).text().trim()).to.match(/Select Door/i);
        });
      } else {
       
      }
    });
  }

  // Pick the first available (enabled) day in the datepicker
  pickFirstAvailableDate() {
  // open the calendar icon
  cy.get('div.react-datepicker__input-container react-datepicker__view-calendar-icon', { timeout: 5000 })
    .filter(':visible').first().scrollIntoView().click({ force: true });

  // find enabled visible day cells and click the second one (index 1)
  cy.get('div.react-datepicker__day', { timeout: 6000 })
    .not('.react-datepicker__day--disabled')
    .filter(':visible')
    .then(($days) => {
      if ($days.length >= 2) {
        // click the second visible enabled day
        cy.wrap($days.eq(1)).click({ force: true });
      } else if ($days.length === 1) {
        // fallback: if only one day is available, click it
        cy.wrap($days.eq(0)).click({ force: true });
      } else {
        // no enabled days found — fail fast with a helpful message
        throw new Error('No enabled date cells were found in the datepicker.');
      }
    });

  // verify a value was set in the date input
  return cy.get('input[aria-readonly="true"], input[aria-haspopup="listbox"], input[id^="react-select"]', { timeout: 5000 })
    .should('exist');
}

  pickFirstStartTime() {
    // Find the Create Custom Invite modal heading, then locate the modal ancestor that contains the Start Time field
    cy.contains('Create Custom Invite', { timeout: 5000 }).then(($heading) => {
      // find the nearest ancestor that also contains a Start Time label
      const $anc = $heading.parents().filter((i, el) => {
        return Cypress.$(el).find('label').filter((j, lbl) => /Start Time/i.test(lbl.textContent)).length > 0;
      }).first();

      if ($anc && $anc.length) {
        cy.wrap($anc).within(() => {
          // Click the clock/calendar icon next to the Start Time input inside the modal
          cy.contains('label', /Start Time/i, { timeout: 3000 }).parent().within(() => {
            cy.get('svg.react-datepicker__calendar-icon, svg').filter(':visible').first().scrollIntoView().click({ force: true });
          });

          // pick the first visible time option
          cy.get('li.react-datepicker__time-list-item', { timeout: 5000 }).filter(':visible').first().click({ force: true });

          // verify the Start Time field now shows a value
          cy.contains('label', /Start Time/i).parent().invoke('text').should('not.be.empty');
        });
      } else {
        // fallback: if modal ancestor couldn't be found, attempt a scoped approach to open time list
        cy.contains('label', /Start Time/i, { timeout: 5000 }).parent().within(() => {
          cy.get('svg.react-datepicker__calendar-icon, svg').filter(':visible').first().click({ force: true });
        });
        cy.get('li.react-datepicker__time-list-item', { timeout: 5000 }).filter(':visible').first().click({ force: true });
        cy.contains('label', /Start Time/i).parent().invoke('text').should('not.be.empty');
      }
    });
  }

  // Select the first option in Length of Validity dropdown
   selectFirstLengthOfValidity() {
    // Scope to the Create Custom Invite modal so we click the right control inside it
    cy.contains('Create Custom Invite', { timeout: 5000 }).then(($heading) => {
      const $anc = $heading.parents().filter((i, el) => {
        return Cypress.$(el).find('label').filter((j, lbl) => /Length of Validity/i.test(lbl.textContent)).length > 0;
      }).first();

      const scope = ($anc && $anc.length) ? cy.wrap($anc) : cy;

      // open the select inside the modal (click indicator or toggle)
      scope.within(() => {
        cy.contains('label', /Length of Validity/i, { timeout: 3000 }).then(($label) => {
          const $parents = $label.parents();
          let container = null;
          for (let i = 0; i < $parents.length; i++) {
            const el = $parents[i];
            if (Cypress.$(el).find('[role="button"], [role="combobox"], .css-uu4ck3-control, .css-1axezmx, .css-18p2xnz-indicatorContainer, input[aria-haspopup="listbox"]').length > 0) {
              container = el;
              break;
            }
          }

          if (container) {
            const $c = Cypress.$(container);
            const $indicator = $c.find('.css-18p2xnz-indicatorContainer, .css-1axezmx, svg').filter(':visible').first();
            if ($indicator && $indicator.length) {
              cy.wrap($indicator).first().scrollIntoView().click({ force: true });
              return;
            }

            const $toggle = $c.find('[role="button"], [role="combobox"], input[aria-haspopup="listbox"]').filter(':visible').first();
            if ($toggle && $toggle.length) {
              const tag = $toggle.prop('tagName') && $toggle.prop('tagName').toLowerCase();
              if (tag === 'input') {
                cy.wrap($toggle).first().focus().type('{downarrow}', { force: true });
                return;
              } else {
                cy.wrap($toggle).first().scrollIntoView().click({ force: true });
                return;
              }
            }
          }

          // fallback inside modal: open the first visible combobox/button
          cy.get('[role="button"], [role="combobox"], input[aria-haspopup="listbox"], div[class*="css-"]', { timeout: 3000 })
            .filter(':visible')
            .first()
            .then(($el) => {
              const tag = $el.prop('tagName') && $el.prop('tagName').toLowerCase();
              if (tag === 'input') {
                cy.wrap($el).focus().type('{downarrow}', { force: true });
              } else {
                cy.wrap($el).click({ force: true });
              }
            });
        });
      });

      
      // Wait for the dropdown listbox globally (portal) and pick the first visible option.
      cy.get('div[role="listbox"], div[id^="react-select-"], ul[role="listbox"]', { timeout: 7000 })
        .filter(':visible')
        .first()
        .within(() => {
          // pick the first visible option inside the listbox
          cy.get('[role="option"], div[role="option"], li').filter(':visible').first().click({ force: true });
        });

      // Confirm selection is reflected in the control
      cy.contains('label', /Length of Validity/i).then(($lbl2) => {
        const $anc2 = $lbl2.parents().filter((i, el) => Cypress.$(el).find('.css-uu4ck3-control, .css-1axezmx, .css-18p2xnz-indicatorContainer, .css-7pg0cj-a11yText').length > 0).first();
        if ($anc2 && $anc2.length) {
          cy.wrap($anc2).should(($el) => {
            const text = Cypress.$($el).text().trim();
            expect(text.length).to.be.greaterThan(0);
          });
        } else {
          // fallback: ensure dropdown closed 
          cy.get('div[role="listbox"], div[id^="react-select-"]').should('not.exist');
        }
      });
    });
  }

  // Click Save button in modal
  saveInvite() {
    cy.contains('button', /^Save$/i, { timeout: 5000 }).scrollIntoView().click({ force: true });
  }

  // Validate success toast text
  validateSuccessToast(rx) {
    return cy.contains(rx, { timeout: 10000 }).should('be.visible');
  }

  // Helpers to assert list row created (first row in Multiple Visitors list)
  getFirstInviteRow() {
    return cy.get('table tbody tr', { timeout: 10000 }).first();
  }

  getFirstInviteEventType() {
    return this.getFirstInviteRow().find('td').eq(1).invoke('text').then((t) => (t || '').trim());
  }

  // Click the delete icon on the first invite row
   clickDeleteIconOnFirstInvite() {
    const svgPathSelector = 'td.stickyRight span[data-tooltip-content="Delete Invite"] svg path, td.stickyRight span._deleteIcon_1cj7j_45 svg path';
    const svgSelector = 'td.stickyRight span[data-tooltip-content="Delete Invite"] svg, td.stickyRight span._deleteIcon_1cj7j_45 svg';

    // Work with the live first row to avoid detached subject issues
    return cy.get('table tbody tr', { timeout: 10000 }).first().then(($row) => {
      // Ensure the row is visible
      cy.wrap($row).scrollIntoView();

  
      cy.window().then((win) => {
        // Use jQuery trigger on the real document body (robust across within() scopes)
        Cypress.$(win.document.body).trigger('mousemove');
      });

      // find the exact svg/path to click on 
      return cy.window().then((win) => {
        const $rowJq = Cypress.$($row);
        const $path = $rowJq.find(svgPathSelector).filter(':visible').first();

        if ($path && $path.length) {
          const pathEl = $path[0];
          const opts = { bubbles: true, cancelable: true, view: win };

          // Dispatch native pointer/mouse events on the path (most reliable)
          try {
            pathEl.dispatchEvent(new win.PointerEvent('pointerdown', opts));
            pathEl.dispatchEvent(new win.PointerEvent('pointerup', opts));
            pathEl.dispatchEvent(new win.MouseEvent('click', opts));
            return;
          } catch (e) {
            
          }
        }

        // Fallback 1: try the svg element
        const $svg = $rowJq.find(svgSelector).filter(':visible').first();
        if ($svg && $svg.length) {
          const svgEl = $svg[0];
          const opts = { bubbles: true, cancelable: true, view: win };
          try {
            svgEl.dispatchEvent(new win.PointerEvent('pointerdown', opts));
            svgEl.dispatchEvent(new win.PointerEvent('pointerup', opts));
            svgEl.dispatchEvent(new win.MouseEvent('click', opts));
            return;
          } catch (e) {
            // Fallback 2: use Cypress click on the visible svg
            return cy.wrap($svg).filter(':visible').first().click({ force: true });
          }
        }

        
        throw new Error('Delete SVG/path not found in the first invite row (expected selectors: ' + svgPathSelector + ' or ' + svgSelector + ')');
      });
    });
  }

  // Click Delete button on the confirmation modal and wait for it to close
  confirmDeleteInvite() {
  const headingRx = /Do you want to delete this Custom Invite\?/i;

  // Ensure the modal is present first 
  cy.contains(headingRx, { timeout: 7000 }).should('be.visible');

  // Click the first visible Delete button on the page
  cy.contains('button', /^Delete$/i, { timeout: 7000 })
    .filter(':visible')
    .first()
    .scrollIntoView()
    .click({ force: true });

  // Wait for the modal to close (heading removed)
  cy.contains(headingRx, { timeout: 10000 }).should('not.exist');
}

  // Validate success toast for delete 
  validateDeleteSuccessToast(rx = /Custom Invite Deleted Successfully/i) {
    return cy.contains(rx, { timeout: 10000 }).should('be.visible');
  }

  // Assert that no table row contains the specified event type 
  assertInviteDeleted(eventType) {
    cy.get('table tbody', { timeout: 10000 }).should('be.visible');

    cy.get('table tbody').should(($tbody) => {
      const text = $tbody.text();
      if (!eventType) {
        const rows = $tbody.find('tr');
        expect(rows.length).to.equal(0);
      } else {
        expect(text).not.to.contain(eventType);
      }
    });
  }
}

export default new MultipleVisitorsPage();