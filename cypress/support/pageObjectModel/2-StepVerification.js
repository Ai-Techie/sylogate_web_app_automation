class TwoStepVerification {
    get heading() {
        return cy.contains('h2', '2-Step Verification');
    }
    get instructionText() {
        return cy.contains('p', 'We sent a verification code to your email.');
    }

    get verificationCodeInput() {
        return cy.get('input[name="verificationCode"]');
    }

    get confirmButton() {
        return cy.contains('button', 'Confirm');
    }

//Enters the verification code and submits the form
    submitButton() {
        return cy.get('button[type="submit"]');
    }
    enterVerificationCode(code) {
        this.verificationCodeInput.each(($input, index) => {
            if (index < code.length) {
                cy.wrap($input).type(code[index]);
            }
        });
    }

    clickConfirm() {
        this.confirmButton().click();
    }

    verifyPageElements() {
        this.heading.should('be.visible');
        this.instructionText.should('be.visible');
        this.verificationCodeInput.should('have.length', 6);
        this.confirmButton.should('be.visible').and('be.enabled');
    }
}
export default new TwoStepVerification();