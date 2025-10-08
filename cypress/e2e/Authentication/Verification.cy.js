 import TwoStepVerification from "../../support/pageObjects/2-StepVerification";
    describe('2-Step Verification Tests', () => {
        beforeEach(() => {
            cy.visit('https://sylogate-estate-app-development.netlify.app/'); //Replace with two-step verification page URL 
            // //Navigating to the 2-step verification code page
            
        });

        it('should allow a user to submit a valid verification code', () => {
            const validCode = '123456'; // Replace with a valid code //need to change this to a dynamic code later
            
            //verify the page is loaded correctly
            TwoStepVerification.verifyPageContent();

            // Enter the valid code and submit
            TwoStepVerification.enterVerificationCode(validCode);
            TwoStepVerification.clickConfirm();

        });
    });
