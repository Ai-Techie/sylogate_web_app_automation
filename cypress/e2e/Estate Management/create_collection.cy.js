

import SignInPage from '../../support/pageObjectModel/sign-inPage';
import CollectionsPage from '../../support/pageObjectModel/collectionsPage';

describe('Collections - create new collection', () => {
  beforeEach(() => {
     cy.fixture('users').then((users) => {
       const user = users.validUser;
       if (!user) throw new Error('Fixture users.validUser not found');
 
       cy.visit('/signin');
       cy.get('form', { timeout: 10000 }).should('be.visible');
       SignInPage.attemptLogin(user.email, user.password);
 
       cy.url({ timeout: 20000 }).should('include', '/estate-selector');
       cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
       cy.contains('button', /continue/i).click();
 
       cy.url({ timeout: 30000 }).should('include', '/dashboard');
 
     });
   });

  it('signs in, navigates to Collections and creates a new collection', () => {
    CollectionsPage.visitCollectionsUrl();

    // Click Collections tab
    CollectionsPage.clickCollectionsTab();

    // Click Create New Collection button
    CollectionsPage.clickCreateNewCollection();

    // Fill the form with
    const rand = Math.floor(Math.random() * 9000) + 1000;
    CollectionsPage.fillCollectionForm({
      name: `E2E Collection ${rand}`,
      description: 'E2E created collection - automation test',
      amount: 1500,
      gracePeriodDays: 5,
    });

    // Submit
    CollectionsPage.clickCreateCollection();

    // Assert success message
    CollectionsPage.assertCollectionCreated();
  });
});