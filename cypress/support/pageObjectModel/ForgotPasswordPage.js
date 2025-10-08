// cypress/page_objects/ForgotPasswordPage.js

class ForgotPasswordPage {
  // Selectors
/*  emailInput() {
    return cy.get('input[name="email"]');
  }

  submitButton() {
    return cy.get('button[type="submit"]');
  }

  successMessage() {
    return cy.contains('Password reset link sent to your email');
  }

  errorMessage() {
    return cy.get('.error-message'); // I am to verify the selector - .error-message, .alert
  }

  invalidEmailMessage() {
    return cy.contains('Please enter a valid email address');
  }

  emptyEmailMessage() {
    return cy.contains('Email is required');
  }

  unregisteredEmailMessage() {
    return cy.contains('No account found with this email');
  }

  forgotPasswordHeader() {
    return cy.contains('Enter your email address');
  }*/


  emailInput() {
    return cy.get('.sc-glJfXD.hfedWj .inputWrapper .input-container input[type="email"]');
  }

  passwordInput() {
    return cy.get('input[name="password"]'); // For the password field
  }

 
  confirmButton() {
    return cy.get('._submitBtnDiv_e6s8h_61.flexRow button');
  }

  passwordRequirementHint() {
    return cy.contains('Password must be 8 characters long');
  }

  forgotPasswordLink() {
    return cy.contains('Forgot password?');
  }


  // Navigate to Forgot Password Page
  navigate() {
    cy.visit('/forgot-password'); // I am to confirm the route
  }

  enterEmail(email) {
    this.emailInput().clear().type(email);
  }

  submit() {
    this.submitButton().click();
  }
}

export default new ForgotPasswordPage();

