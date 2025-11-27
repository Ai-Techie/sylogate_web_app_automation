import SignInPage from '../../support/pageObjectModel/sign-inPage';
import ResidentsListPage from '../../support/pageObjectModel/residentsListPage';

const RESIDENTS_LIST_URL = '/dashboard/oversight/residents-list';

describe('Residents List - toggle resident enabled/disabled', () => {
  beforeEach(() => {
    cy.fixture('users').then((users) => {
          const user = users.validUser;
          cy.visit('/signin');
          cy.get('form').should('be.visible');
          SignInPage.attemptLogin(user.email, user.password);
    
          // Select an estate 
          cy.url({ timeout: 20000 }).should('include', '/estate-selector');
          cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
          cy.contains('button', /continue/i).click();
        });
      
      // ensure dashboard reached
      cy.url({ timeout: 30000 }).should('include', '/dashboard');
      // navigate to Residents List page
      cy.visit(RESIDENTS_LIST_URL);
      cy.get('table, tbody, tr', { timeout: 30000 }).should('exist');
    });

  it('should validate that user can disable/enable a  resident if currently enabled/disabled', () => {
      ResidentsListPage.goToFirstResidentDetails();
  
      // On the detail page, check for the action button (Disable Resident or Enable Resident)
      ResidentsListPage.getEnableDisableButton().then(($btn) => {
        // normalize button text
        const txt = ($btn.text() || '').trim();
        if (/Disable Resident/i.test(txt)) {
          // resident is enabled -> disable flow
          cy.wrap($btn).click({ force: true });
  
          // confirm modal text appears
          ResidentsListPage.getConfirmModalText().should('contain.text', 'Do you want to disable this Resident?');
  
          // click Disable in modal
          ResidentsListPage.confirmAction('Disable');
  
          // verify success toast
          ResidentsListPage.validateSuccessToast(/Resident Account Disabled Successfully/i);
  
          // verify the page now shows an Enable button
          ResidentsListPage.getEnableDisableButton().should('contain.text', 'Enable Resident');
        } else if (/Enable Resident/i.test(txt)) {
          // resident is disabled -> enable flow
          cy.wrap($btn).click({ force: true });
  
          // confirm modal text appears
          ResidentsListPage.getConfirmModalText().should('contain.text', 'Do you want to enable this Resident?');
  
          // click Enable in modal
          ResidentsListPage.confirmAction('Enable');
  
          // verify success toast
          ResidentsListPage.validateSuccessToast(/Resident Account Enabled Successfully/i);
  
          // verify the page now shows a Disable button
          ResidentsListPage.getEnableDisableButton().should('contain.text', 'Disable Resident');
        } else {
          // Unexpected button text — fail early with debugging info
          throw new Error(`Unexpected Enable/Disable button text: "${txt}"`);
        }
      });
    });

  it('should validate that canceling the confirmation modal does not change resident state', () => {
    ResidentsListPage.goToFirstResidentDetails();

    ResidentsListPage.getEnableDisableButton().then(($btn) => {
      const txt = ($btn.text() || '').trim();
      // open modal
      cy.wrap($btn).click({ force: true });

      // ensure modal present
      ResidentsListPage.getConfirmModalText().should('exist');

      // Click Cancel on modal
      ResidentsListPage.cancelConfirm();

      // Ensure no success toast appears and the original button text remains
      if (/Disable Resident/i.test(txt)) {
        // should still be Disable (i.e., still enabled)
        ResidentsListPage.getEnableDisableButton().should('contain.text', 'Disable Resident');
      } else if (/Enable Resident/i.test(txt)) {
        ResidentsListPage.getEnableDisableButton().should('contain.text', 'Enable Resident');
      }
      // Ensure no toast appeared
      cy.contains(/Resident Account (Disabled|Enabled) Successfully/i, { timeout: 2000 }).should('not.exist');
    });
  });

   it('should edit an existing resident details and verify changes', () => {
    const newData = {
      firstName: `Tester 1`,
      lastName: `Quality`,
    };

    ResidentsListPage.goToFirstResidentDetails();

    // Activate edit mode
    ResidentsListPage.activateEditMode();

    // Fill the fields
    ResidentsListPage.fillEditFields(newData);

    // Save edits
    ResidentsListPage.saveEdit();

    // Validate success toast
    ResidentsListPage.validateSuccessToast(/Resident Edited Successfully/i);

    // Verify the form inputs/displayed values changed to the new values
    cy.get('input[name="firstName"]', { timeout: 5000 }).should('have.value', newData.firstName);
    cy.get('input[name="lastName"]', { timeout: 5000 }).should('have.value', newData.lastName);
});

 it('should deactivate (or activate) an existing resident', () => {
    ResidentsListPage.openFirstRowActionMenu();

    //Attempt to select "Deactivate Resident" first, if not found, select "Activate Resident"
    ResidentsListPage.selectRowMenuItem('Deactivate Resident');

    // Confirm modal appears (disable flow)
    ResidentsListPage.getConfirmModalText().should('contain.text', 'Do you want to disable this Resident?');

    // Click Disable
    ResidentsListPage.confirmAction('Disable');

    // Verify success toast for disable (screenshot shows this message)
    ResidentsListPage.validateSuccessToast(/Resident Account Disabled Successfully/i);
});

it('should delete an existing resident and verify removal', () => {
    // capture email of the first row so we can confirm removal
    ResidentsListPage.getFirstRowEmail().then((email) => {
      // open row menu and select Delete
      ResidentsListPage.openFirstRowActionMenu();
      ResidentsListPage.selectRowMenuItem('Delete Resident');

      // Confirm delete modal is shown
      ResidentsListPage.getConfirmModalText().should('contain.text', 'Do you really want to delete this Resident?');

      // Click Delete
      ResidentsListPage.confirmAction('Delete');

      // Validate row no longer contains the captured email (table updated)
      // Wait briefly for backend change to reflect before asserting removal
      cy.wait(500);
      ResidentsListPage.assertRowWithEmailNotPresent(email);

      // Check for any "deleted" text on the page as additional confirmation
      cy.get('body').then(($body) => {
        if (/$deleted/i.test($body.text())) {
          // If any "deleted" text exists, assert it's visible
          cy.contains(/deleted/i, { timeout: 10000 }).should('be.visible');
        }
      });
    });
});

  it('toggles the Allow App Access switch for the first resident (enable if disabled, disable if enabled)', () => {
    // open first resident detail
    ResidentsListPage.goToFirstResidentDetails();

    // read current state
    ResidentsListPage.isAllowAppAccessEnabled().then((enabled) => {
      const desired = !enabled; // toggle to opposite state
      // set desired state
      ResidentsListPage.setAllowAppAccess(desired);

      // verify final state
      ResidentsListPage.isAllowAppAccessEnabled().should('equal', desired);
    });
  });
});
