 import TwoStepVerification from "../../support/pageObjects/2-StepVerification";
    describe('2-Step Verification Tests', () => {
        beforeEach(() => {
            cy.visit('https://sylogate-estate-app-development.netlify.app/');  
             //Navigating to the 2-step verification code page
            
        });

        it('should allow a user to submit a valid verification code', () => {
            const validCode = '123456'; 
            
            //verify the page is loaded correctly
            TwoStepVerification.verifyPageContent();

            // Enter the valid code and submit
            TwoStepVerification.enterVerificationCode(validCode);
            TwoStepVerification.clickConfirm();

        });
    });
