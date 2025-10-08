// cypress/e2e/auth/forgot_password.cy.js

import ForgotPasswordPage from "../../support/pageObjectModel/ForgotPasswordPage";

describe('Forgot Password module', () => {
  beforeEach(() => {
    cy.visit('/signin'); // Navigate to the signin page
  });

  it('User should find the "Forgot password?" element displayed on the UI and is clickable', () => {
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.should('be.visible', { timeout: 5000000 });
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.click({ timeout: 5000000 });
    cy.url().should('include', '/forgot-password', { timeout: 5000000 }); // Confirm navigation to forgot-password page
    cy.contains('Please input email used to create account').should('be.visible', { timeout: 5000000 });
  });

  it('System should not accept empty email field and display error message when submitting', () => {
cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.should('be.visible', { timeout: 5000000 });
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.click({ timeout: 5000000 });
    cy.get('input[type ="email"]').should('be.visible', { timeout: 5000000 });
    cy.contains('button', 'Confirm').click({timeout: 5000000});
    
    //Assert the error message is visible
    cy.contains('Email is required').should('be.visible');
  });

  it('should show error for invalid or unregistered email format', () => {
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.should('be.visible', { timeout: 5000000 });
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.click({ timeout: 5000000 });
    cy.get('input[type ="email"]').should('be.visible', { timeout: 5000000 });// Ensure the email input is visible
    cy.get('input[type ="email"]').type('invalid-email-format', { timeout: 5000000 }); // Enter an invalid email format
    cy.contains('button', 'Confirm').click({timeout: 5000000});

    //Assert that the invalid email format message is visible
    cy.contains('Enter a valid email address').should('be.visible');
  });

  it('should show error for unregistered email format', () => {
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43') //
.should('be.visible', { timeout: 5000000 });
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.click({ timeout: 5000000 });
    cy.get('input[type ="email"]').should('be.visible', { timeout: 5000000 });// Ensure the email input is visible
    cy.get('input[type ="email"]').type('ahggdh@hotmail.com', { timeout: 5000000 }); // Enter an invalid email format
    cy.contains('button', 'Confirm').click({timeout: 5000000});

    //Assert that the account does not exist message is visible
    cy.contains('Account does not exist').should('be.visible');
  });

    it('System should send reset link to user email', () => {
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43') //
.should('be.visible', { timeout: 5000000 });
    cy.get('._passwordWrapper_e6s8h_37.flex.flex-col').find('label.text-sm.xl\\:text-base.text-text-primary.font-regular.leading-none._forgotPassword_e6s8h_43')
.click({ timeout: 5000000 });
    cy.get('input[type ="email"]').should('be.visible', { timeout: 5000000 });// Ensure the email input is visible
    cy.get('input[type ="email"]').type('ogudu.ngozi45@gmail.com', { timeout: 5000000 }); // Enter an invalid email format
    cy.contains('button', 'Confirm').click({timeout: 5000000});
    cy.contains('Reset link has been sent to your email address').should('be.visible');
  });
});
