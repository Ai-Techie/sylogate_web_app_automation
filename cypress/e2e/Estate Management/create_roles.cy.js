

import SignInPage from '../../support/pageObjectModel/sign-inPage';
import UserRolePage from '../../support/pageObjectModel/userRolePage';

const USER_ROLE_URL_PATH = '/dashboard/estate-management/staff-management?tab=user-role';

describe('User Role - create roles (one permission per test)', () => {
  beforeEach(() => {
    // sign in flow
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

      // navigate to User Role tab
      UserRolePage.visitUserRolePage();
      cy.url({ timeout: 10000 }).should('include', USER_ROLE_URL_PATH);
    });
  });

  it('creates role with Select All (Estate Portal) permission', () => {
    const roleTitle = 'E2E Role - Select All (Estate Portal)';

    UserRolePage.clickAddNewRole();
    UserRolePage.fillRoleForm({ title: roleTitle, permissionDataId: 'Select All (Estate Portal)' });
    UserRolePage.clickCreate();
    UserRolePage.assertRoleCreated(roleTitle);
  });

  it('creates role with Resident Oversight permission', () => {
    const roleTitle = 'E2E Role - Resident Oversight';

    UserRolePage.clickAddNewRole();
    UserRolePage.fillRoleForm({ title: roleTitle, permissionDataId: 'residentOversightPermissions' });
    UserRolePage.clickCreate();
    UserRolePage.assertRoleCreated(roleTitle);
  });

  it('creates role with Access Control permission', () => {
    const roleTitle = 'E2E Role - Access Control';

    UserRolePage.clickAddNewRole();
    UserRolePage.fillRoleForm({ title: roleTitle, permissionDataId: 'accessManagementPermissions' });
    UserRolePage.clickCreate();
    UserRolePage.assertRoleCreated(roleTitle);
  });

  it('creates role with Estate Management permission', () => {
    const roleTitle = 'E2E Role - Estate Management';

    UserRolePage.clickAddNewRole();
    UserRolePage.fillRoleForm({ title: roleTitle, permissionDataId: 'estateSettingsPermissions' });
    UserRolePage.clickCreate();
    UserRolePage.assertRoleCreated(roleTitle);
  });

  it('creates role with Security Settings permission', () => {
    const roleTitle = 'E2E Role - Security Settings';

    UserRolePage.clickAddNewRole();
    UserRolePage.fillRoleForm({ title: roleTitle, permissionDataId: 'securitySettingsPermissions' });
    UserRolePage.clickCreate();
    UserRolePage.assertRoleCreated(roleTitle);
  });

  it('creates role with Communications permission', () => {
    const roleTitle = 'E2E Role - Communications';

    UserRolePage.clickAddNewRole();
    UserRolePage.fillRoleForm({ title: roleTitle, permissionDataId: 'communicationPermissions' });
    UserRolePage.clickCreate();
    UserRolePage.assertRoleCreated(roleTitle);
  });
});