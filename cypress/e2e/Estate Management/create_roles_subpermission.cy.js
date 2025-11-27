
import SignInPage from '../../support/pageObjectModel/sign-inPage';
import UserRoleSubPermissionPage from '../../support/pageObjectModel/userRoleSubpermissionPage';

const USER_ROLE_URL_PATH = '/dashboard/estate-management/staff-management?tab=user-role';

function randomRoleTitle(base) {
  const suffix = Math.random().toString(36).substring(2, 8);
  return `${base} - ${suffix}`;
}

describe('User Role Sub-permissions (targeted tests)', () => {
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
      UserRoleSubPermissionPage.visitUserRolePage();
      cy.url({ timeout: 10000 }).should('include', USER_ROLE_URL_PATH);
    });
  });

  it('Resident Oversight: should select 3 sub-permissions and create role (includes Staff Application)', () => {
    const title = randomRoleTitle('E2E Role - Resident Oversight');
    UserRoleSubPermissionPage.clickAddNewRole();
    UserRoleSubPermissionPage.setTitle(title);
    // stable radio selection: input[name="staffApplicationPermissions"][value="ADMIN_ACCESS"]
    UserRoleSubPermissionPage.selectStaffApplication('ADMIN_ACCESS');
    UserRoleSubPermissionPage.selectPermissions(['RESIDENT_LIST', 'RESIDENT_DETAILS', 'ADD_RESIDENT']);
    UserRoleSubPermissionPage.clickCreate();
    UserRoleSubPermissionPage.assertRoleCreated(title);
  });

  it('Access Control: should toggle group-level, select-all and create role (without Staff Application)', () => {
    const title = randomRoleTitle('Access Role - Access Control');
    UserRoleSubPermissionPage.clickAddNewRole();
    UserRoleSubPermissionPage.setTitle(title);
    UserRoleSubPermissionPage.togglePermission('accessManagementPermissions');
    UserRoleSubPermissionPage.clickCreate();
    UserRoleSubPermissionPage.assertRoleCreated(title);
  });

  it('Security Settings: should toggle group-level, select-all and create role (without Staff Application)', () => {
    const title = randomRoleTitle('Security Role - Security Settings');
    UserRoleSubPermissionPage.clickAddNewRole();
    UserRoleSubPermissionPage.setTitle(title);
    UserRoleSubPermissionPage.togglePermission('securitySettingsPermissions');
    UserRoleSubPermissionPage.clickCreate();
    UserRoleSubPermissionPage.assertRoleCreated(title);
  });
});