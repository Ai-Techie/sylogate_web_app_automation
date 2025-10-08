// Registration and Login Fields
class SignInPage {
  emailInput() {
    return cy.get('input[data-id="email-input"]', { timeout: 10000 }).first();
  }

  passwordInput() {
    return cy.get('input[data-id="password-input"]', { timeout: 10000 }).first();
  }

  confirmButton () {
    return cy.get('._submitBtnDiv_e6s8h_61 [type="button"]');
  }

  attemptLogin(email, password) {
    this.emailInput().should('be.visible').clear().type(email);
    this.passwordInput().should('be.visible').clear().type(password);
    this.confirmButton().should('be.visible').click();
  }
}

export default new SignInPage();
